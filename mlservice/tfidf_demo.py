import pandas as pd
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer

# Load cleaned dataset
file_path = Path(__file__).parent / "data" / "cleaned_grievances.csv"
df = pd.read_csv(file_path)

# Get complaint text
complaints = df["cleaned_text"]

# Create TF-IDF vectorizer
vectorizer = TfidfVectorizer()

# Convert text into numerical vectors
tfidf_matrix = vectorizer.fit_transform(complaints)

# Display vocabulary
print("Vocabulary:")
print(vectorizer.get_feature_names_out())

# Display matrix shape
print("\nTF-IDF Matrix Shape:")
print(tfidf_matrix.shape)

# Display first complaint's TF-IDF scores
print("\nFirst Complaint TF-IDF Scores:")
first_row = tfidf_matrix[0].toarray()[0]

for word, score in zip(vectorizer.get_feature_names_out(), first_row):
    if score > 0:
        print(word, ":", round(score, 3))