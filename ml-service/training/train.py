import os
import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import classification_report, accuracy_score, f1_score

def train_crop_model():
    current_dir = os.path.dirname(os.path.abspath(__file__))
    dataset_path = os.path.join(current_dir, '..', 'datasets', 'Crop_recommendation.csv')
    models_dir = os.path.join(current_dir, '..', 'models')
    os.makedirs(models_dir, exist_ok=True)

    print(f"Loading dataset from: {dataset_path}")
    df = pd.read_csv(dataset_path)

    feature_cols = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
    X = df[feature_cols]
    y = df['label']

    label_encoder = LabelEncoder()
    y_encoded = label_encoder.fit_transform(y)

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
    )

    models = {
        'Random Forest': RandomForestClassifier(n_estimators=100, random_state=42),
        'Decision Tree': DecisionTreeClassifier(random_state=42),
        'Gradient Boosting': GradientBoostingClassifier(n_estimators=100, random_state=42)
    }

    best_model = None
    best_score = 0.0
    best_name = ""
    results = {}

    for name, model in models.items():
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        acc = accuracy_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred, average='weighted')
        cv_scores = cross_val_score(model, X_scaled, y_encoded, cv=5)
        
        results[name] = {
            'accuracy': acc,
            'f1': f1,
            'cv_mean': cv_scores.mean()
        }
        print(f"[{name}] Accuracy: {acc:.4f} | F1: {f1:.4f} | 5-Fold CV: {cv_scores.mean():.4f}")

        if acc > best_score:
            best_score = acc
            best_model = model
            best_name = name

    print(f"\n---> Selected Best Model: {best_name} with Accuracy = {best_score:.4f}")

    # Save artifacts
    model_path = os.path.join(models_dir, 'crop_recommendation_rf.joblib')
    scaler_path = os.path.join(models_dir, 'scaler.joblib')
    encoder_path = os.path.join(models_dir, 'label_encoder.joblib')

    joblib.dump(best_model, model_path)
    joblib.dump(scaler, scaler_path)
    joblib.dump(label_encoder, encoder_path)

    print(f"Saved model to {model_path}")
    print(f"Saved scaler to {scaler_path}")
    print(f"Saved label encoder to {encoder_path}")

if __name__ == '__main__':
    train_crop_model()
