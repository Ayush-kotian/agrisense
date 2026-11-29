import numpy as np
import pandas as pd
import os

# Set seed for reproducibility
np.random.seed(42)

# Standard agronomic profiles for 22 crops (mean and std dev for N, P, K, temp, humidity, pH, rainfall)
crop_profiles = {
    'rice':        {'N': (80, 10), 'P': (47, 7),  'K': (40, 5),  'temp': (23.6, 2.0), 'humidity': (82.3, 4.0), 'ph': (6.4, 0.4), 'rainfall': (236.2, 35.0)},
    'maize':       {'N': (77, 10), 'P': (48, 7),  'K': (20, 4),  'temp': (22.3, 3.0), 'humidity': (65.0, 6.0), 'ph': (6.2, 0.5), 'rainfall': (84.8, 15.0)},
    'chickpea':    {'N': (40, 8),  'P': (67, 8),  'K': (80, 5),  'temp': (18.8, 2.0), 'humidity': (16.8, 2.0), 'ph': (7.3, 0.6), 'rainfall': (80.1, 10.0)},
    'kidneybeans': {'N': (20, 6),  'P': (67, 8),  'K': (20, 4),  'temp': (20.1, 3.0), 'humidity': (21.6, 2.0), 'ph': (5.7, 0.2), 'rainfall': (105.9, 20.0)},
    'pigeonpeas':  {'N': (20, 6),  'P': (67, 8),  'K': (20, 4),  'temp': (27.7, 3.0), 'humidity': (65.7, 8.0), 'ph': (5.7, 0.8), 'rainfall': (149.5, 25.0)},
    'mothbeans':   {'N': (20, 6),  'P': (48, 7),  'K': (20, 4),  'temp': (28.1, 2.0), 'humidity': (53.1, 7.0), 'ph': (6.8, 1.0), 'rainfall': (51.2, 10.0)},
    'mungbean':    {'N': (20, 6),  'P': (48, 7),  'K': (20, 4),  'temp': (28.5, 2.0), 'humidity': (85.5, 3.0), 'ph': (6.7, 0.4), 'rainfall': (48.4, 8.0)},
    'blackgram':   {'N': (40, 8),  'P': (67, 8),  'K': (19, 3),  'temp': (29.9, 2.0), 'humidity': (65.1, 5.0), 'ph': (7.1, 0.4), 'rainfall': (67.8, 10.0)},
    'lentil':      {'N': (18, 5),  'P': (68, 8),  'K': (19, 3),  'temp': (24.5, 3.0), 'humidity': (64.8, 5.0), 'ph': (6.9, 0.5), 'rainfall': (45.7, 8.0)},
    'pomegranate': {'N': (18, 5),  'P': (18, 5),  'K': (40, 5),  'temp': (21.8, 2.0), 'humidity': (90.1, 3.0), 'ph': (6.4, 0.5), 'rainfall': (107.5, 15.0)},
    'banana':      {'N': (100, 12),'P': (82, 9),  'K': (50, 6),  'temp': (27.3, 2.0), 'humidity': (80.3, 4.0), 'ph': (5.9, 0.4), 'rainfall': (104.6, 15.0)},
    'mango':       {'N': (20, 6),  'P': (27, 5),  'K': (30, 5),  'temp': (31.2, 3.0), 'humidity': (50.1, 4.0), 'ph': (5.7, 0.4), 'rainfall': (94.7, 12.0)},
    'grapes':      {'N': (23, 6),  'P': (132, 10),'K': (200, 10),'temp': (23.8, 3.0), 'humidity': (81.8, 3.0), 'ph': (6.0, 0.4), 'rainfall': (69.6, 10.0)},
    'watermelon':  {'N': (99, 10), 'P': (17, 4),  'K': (50, 5),  'temp': (25.5, 2.0), 'humidity': (85.1, 4.0), 'ph': (6.4, 0.4), 'rainfall': (50.7, 8.0)},
    'muskmelon':   {'N': (100, 10),'P': (17, 4),  'K': (50, 5),  'temp': (28.6, 2.0), 'humidity': (92.3, 3.0), 'ph': (6.3, 0.3), 'rainfall': (24.6, 5.0)},
    'apple':       {'N': (20, 6),  'P': (134, 10),'K': (199, 10),'temp': (22.6, 2.0), 'humidity': (92.3, 3.0), 'ph': (5.9, 0.4), 'rainfall': (112.6, 15.0)},
    'orange':      {'N': (19, 5),  'P': (16, 4),  'K': (10, 3),  'temp': (22.8, 3.0), 'humidity': (92.1, 3.0), 'ph': (7.0, 0.4), 'rainfall': (110.4, 15.0)},
    'papaya':      {'N': (49, 8),  'P': (59, 7),  'K': (50, 5),  'temp': (33.7, 3.0), 'humidity': (92.4, 3.0), 'ph': (6.7, 0.4), 'rainfall': (142.6, 20.0)},
    'coconut':     {'N': (21, 6),  'P': (16, 4),  'K': (30, 5),  'temp': (27.4, 2.0), 'humidity': (94.8, 3.0), 'ph': (5.9, 0.4), 'rainfall': (175.7, 25.0)},
    'cotton':      {'N': (117, 12),'P': (46, 7),  'K': (19, 4),  'temp': (23.9, 2.0), 'humidity': (79.8, 4.0), 'ph': (6.9, 0.5), 'rainfall': (80.3, 12.0)},
    'jute':        {'N': (78, 10), 'P': (46, 7),  'K': (40, 5),  'temp': (24.9, 2.0), 'humidity': (79.6, 4.0), 'ph': (6.7, 0.4), 'rainfall': (174.7, 25.0)},
    'coffee':      {'N': (101, 11),'P': (28, 5),  'K': (29, 5),  'temp': (25.5, 2.0), 'humidity': (57.6, 5.0), 'ph': (6.7, 0.4), 'rainfall': (158.0, 20.0)}
}

rows = []
samples_per_crop = 100

for crop, stats in crop_profiles.items():
    for _ in range(samples_per_crop):
        N = max(0, round(np.random.normal(stats['N'][0], stats['N'][1]), 2))
        P = max(0, round(np.random.normal(stats['P'][0], stats['P'][1]), 2))
        K = max(0, round(np.random.normal(stats['K'][0], stats['K'][1]), 2))
        temp = round(np.random.normal(stats['temp'][0], stats['temp'][1]), 2)
        humidity = max(10, min(100, round(np.random.normal(stats['humidity'][0], stats['humidity'][1]), 2)))
        ph = max(3.5, min(9.5, round(np.random.normal(stats['ph'][0], stats['ph'][1]), 2)))
        rainfall = max(10, round(np.random.normal(stats['rainfall'][0], stats['rainfall'][1]), 2))
        
        rows.append({
            'N': N,
            'P': P,
            'K': K,
            'temperature': temp,
            'humidity': humidity,
            'ph': ph,
            'rainfall': rainfall,
            'label': crop
        })

df = pd.DataFrame(rows)
output_dir = os.path.dirname(__file__)
output_path = os.path.join(output_dir, 'Crop_recommendation.csv')
df.to_csv(output_path, index=False)
print(f"Generated {len(df)} rows across 22 crops saved to {output_path}")
