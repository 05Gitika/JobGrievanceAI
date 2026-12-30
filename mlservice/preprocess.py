
import re

def preprocess_text(text):

    # Convert text to lowercase
    text = text.lower()

    # Remove special characters and punctuation
    text = re.sub(r"[^a-zA-Z0-9\s]", " ", text)

    # Remove extra spaces
    text = re.sub(r"\s+", " ", text).strip()

    return text


# Test the function
sample = "MY Salary HAS NOT BEEN Credited!!!"

cleaned = preprocess_text(sample)

print("Original:", sample)
print("Processed:", cleaned)

import pandas as pd
from pathlib import Path

# Load dataset
file_path = Path(__file__).parent / "data" / "grievances.csv"
df = pd.read_csv(file_path)

# Apply preprocessing
df["cleaned_text"] = df["complaint_text"].apply(preprocess_text)

# Display original and cleaned text
print(df[["complaint_text", "cleaned_text"]].head())

# Save processed dataset
df.to_csv(
    Path(__file__).parent / "data" / "cleaned_grievances.csv",
    index=False
)

print("\nPreprocessing completed!")