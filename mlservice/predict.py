
import joblib
from pathlib import Path
from priority import determine_priority
from sentiment import analyze_sentiment
from preprocess import preprocess_text

# Locate saved model
BASE_DIR = Path(__file__).parent
MODEL_PATH = BASE_DIR / "models" / "grievance_model.pkl"

# Load trained model
model = joblib.load(MODEL_PATH)

print("JobGrievanceAI - Complaint Classifier")

while True:

    complaint = input("\nEnter employee complaint (or type exit): ")

    if complaint.lower() == "exit":
        print("Exiting classifier...")
        break

    # Preprocess complaint
    cleaned_complaint = preprocess_text(complaint)

    # Predict category
    prediction = model.predict([cleaned_complaint])

   # Get prediction probabilities
probabilities = model.predict_proba([cleaned_complaint])[0]

# Display probability for each category
print("\nCategory-wise probabilities:")

for category, probability in zip(model.classes_, probabilities):
    print(category, ":", round(probability * 100, 2), "%")

# Display highest probability
confidence = max(probabilities) * 100

print("\nPredicted Category:", prediction[0])
print("Model Confidence:", round(confidence, 2), "%")

priority = determine_priority(complaint)
print("Priority:", priority)