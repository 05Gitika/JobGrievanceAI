
import pandas as pd

# 1. Load the CSV dataset
df = pd.read_csv("data/grievances.csv")

# 2. Display the first five records
print("\nFIRST FIVE RECORDS")
print(df.head())

# 3. Check the number of rows and columns
print("\nDATASET SHAPE")
print(df.shape)

# 4. Check column names and data types
print("\nDATASET INFORMATION")
df.info()

# 5. Check missing values
print("\nMISSING VALUES")
print(df.isnull().sum())

# 6. Check duplicate records
print("\nDUPLICATE RECORDS")
print(df.duplicated().sum())

# 7. Check category distribution
print("\nCATEGORY DISTRIBUTION")
print(df["category"].value_counts())

# 8. Check priority distribution
print("\nPRIORITY DISTRIBUTION")
print(df["priority"].value_counts())

# 9. Display statistical summary
print("\nDATASET SUMMARY")
print(df.describe(include="all"))
