param(
    [Parameter(Mandatory = $true)]
    [string]$FilePath,
    [string]$Mode = "image"
)

$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Runtime.WindowsRuntime

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

Function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    $netTask.Result
}

[Windows.Storage.Streams.IRandomAccessStream, Windows.Storage.Streams, ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapTransform, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapPixelFormat, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapAlphaMode, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.ExifOrientationMode, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.ColorManagementMode, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapRotation, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime] | Out-Null

Function Get-OcrEngine {
    $engine = $null
    $langs = @("en-IN", "en-GB", "en-US")
    foreach ($tag in $langs) {
        try {
            $lang = New-Object Windows.Globalization.Language($tag)
            if ([Windows.Media.Ocr.OcrEngine]::IsLanguageSupported($lang)) {
                $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($lang)
                if ($engine) { return $engine }
            }
        } catch {}
    }
    return [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
}

Function Reconstruct-Rows($ocrResult) {
    $words = @()
    foreach ($line in $ocrResult.Lines) {
        foreach ($w in $line.Words) {
            $words += [PSCustomObject]@{
                Text = $w.Text
                X = [double]$w.BoundingRect.X
                Y = [double]$w.BoundingRect.Y
                MidY = [double]$w.BoundingRect.Y + ([double]$w.BoundingRect.Height / 2.0)
                Height = [double]$w.BoundingRect.Height
            }
        }
    }

    if ($words.Count -eq 0) { return "" }

    $sortedWords = $words | Sort-Object MidY, X
    $rows = @()
    foreach ($word in $sortedWords) {
        $placed = $false
        foreach ($row in $rows) {
            $tol = [Math]::Max($row.AvgHeight, $word.Height) * 0.65
            if ([Math]::Abs($word.MidY - $row.AvgY) -le $tol) {
                $row.Words += $word
                $count = $row.Words.Count
                $row.AvgY = (($row.AvgY * ($count - 1)) + $word.MidY) / $count
                $placed = $true
                break
            }
        }
        if (-not $placed) {
            $rows += [PSCustomObject]@{
                AvgY = $word.MidY
                AvgHeight = $word.Height
                Words = @($word)
            }
        }
    }

    $linesOut = @()
    foreach ($row in ($rows | Sort-Object AvgY)) {
        $linesOut += ((($row.Words | Sort-Object X) | ForEach-Object { $_.Text }) -join ' ')
    }
    return ($linesOut -join "`n")
}

Function Recognize-Stream($stream, $engine) {
    $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $w = [uint32]$decoder.PixelWidth
    $h = [uint32]$decoder.PixelHeight
    $maxDim = [uint32][Windows.Media.Ocr.OcrEngine]::MaxImageDimension
    if ($maxDim -lt 100) { $maxDim = [uint32]2600 }

    $targetMax = $maxDim - 100
    $scaledW = $w
    $scaledH = $h
    $maxSide = [Math]::Max($w, $h)

    if ($maxSide -gt $targetMax) {
        $ratio = $targetMax / [double]$maxSide
        $scaledW = [uint32][Math]::Max(1, [Math]::Round($w * $ratio))
        $scaledH = [uint32][Math]::Max(1, [Math]::Round($h * $ratio))
    } elseif ($maxSide -lt 600 -and $maxSide -gt 0) {
        $ratio = [Math]::Min(2.0, 900.0 / [double]$maxSide)
        $scaledW = [uint32][Math]::Round($w * $ratio)
        $scaledH = [uint32][Math]::Round($h * $ratio)
    }

    $rotations = @(
        [Windows.Graphics.Imaging.BitmapRotation]::None,
        [Windows.Graphics.Imaging.BitmapRotation]::Clockwise90Degrees,
        [Windows.Graphics.Imaging.BitmapRotation]::Clockwise270Degrees,
        [Windows.Graphics.Imaging.BitmapRotation]::Clockwise180Degrees
    )

    $bestText = ""
    foreach ($rot in $rotations) {
        $transform = New-Object Windows.Graphics.Imaging.BitmapTransform
        if ($scaledW -ne $w -or $scaledH -ne $h) {
            $transform.ScaledWidth = $scaledW
            $transform.ScaledHeight = $scaledH
        }
        $transform.Rotation = $rot

        $bitmap = Await ($decoder.GetSoftwareBitmapAsync(
            [Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8,
            [Windows.Graphics.Imaging.BitmapAlphaMode]::Premultiplied,
            $transform,
            [Windows.Graphics.Imaging.ExifOrientationMode]::RespectExifOrientation,
            [Windows.Graphics.Imaging.ColorManagementMode]::DoNotColorManage
        )) ([Windows.Graphics.Imaging.SoftwareBitmap])

        $ocrResult = Await ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
        $bitmap.Dispose()

        $text = Reconstruct-Rows $ocrResult
        if ($text.Length -gt $bestText.Length) {
            $bestText = $text
        }

        # If initial upright pass extracted substantial text (or soil indicators), return immediately
        if ($rot -eq [Windows.Graphics.Imaging.BitmapRotation]::None -and $bestText.Length -ge 45) {
            break
        }
    }

    return $bestText
}

$absPath = (Resolve-Path $FilePath).Path
$engine = Get-OcrEngine
if (-not $engine) {
    throw "Windows OCR Engine could not be initialized for English."
}

$fs = [System.IO.File]::OpenRead($absPath)
try {
    $stream = [System.IO.WindowsRuntimeStreamExtensions]::AsRandomAccessStream($fs)

    if ($Mode -eq "pdf") {
        [Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType=WindowsRuntime] | Out-Null
        [Windows.Data.Pdf.PdfPageRenderOptions, Windows.Data.Pdf, ContentType=WindowsRuntime] | Out-Null
        $pdfDoc = Await ([Windows.Data.Pdf.PdfDocument]::LoadFromStreamAsync($stream)) ([Windows.Data.Pdf.PdfDocument])
        $pageCount = [Math]::Min([int]$pdfDoc.PageCount, 3)
        $allPagesText = @()

        for ($i = 0; $i -lt $pageCount; $i++) {
            $page = $pdfDoc.GetPage([uint32]$i)
            $memStream = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
            try {
                $opts = New-Object Windows.Data.Pdf.PdfPageRenderOptions
                $opts.DestinationWidth = [uint32][Math]::Min(2200, [Math]::Max(1400, [int]($page.Size.Width * 2)))
                $action = $page.RenderToStreamAsync($memStream, $opts)
                $asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
                    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction'
                })[0].Invoke($null, @($action))
                $asTask.Wait(-1) | Out-Null

                $memStream.Seek(0)
                $pageText = Recognize-Stream $memStream $engine
                if ($pageText) { $allPagesText += $pageText }
            } finally {
                $memStream.Dispose()
                $page.Dispose()
            }
        }
        [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
        Write-Output ($allPagesText -join "`n")
    } else {
        $text = Recognize-Stream $stream $engine
        [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
        Write-Output $text
    }
} finally {
    $fs.Dispose()
}
