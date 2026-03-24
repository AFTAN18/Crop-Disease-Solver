import os
import time
import torch
import torch.nn as nn
import torch.optim as optim
from torchvision import datasets, transforms, models
from torch.utils.data import DataLoader

# Configuration
DATASET_DIR = "dataset" # Ensure paths: dataset/train/ and dataset/val/
BATCH_SIZE = 32
EPOCHS = 20
LEARNING_RATE = 0.001
MODEL_SAVE_PATH = "crop_disease_model.pth"
CLASSES_SAVE_PATH = "classes.txt"

def train_model():
    print("Initializing Crop Disease Training Pipeline...")
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")

    # 1. Data Augmentation and Normalization
    # Training transforms add variation (rotation, flip, zoom/resizing, brightness)
    train_transforms = transforms.Compose([
        transforms.RandomResizedCrop(224, scale=(0.8, 1.0)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomRotation(20),
        transforms.ColorJitter(brightness=0.2, contrast=0.2),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
    ])

    # Validation transforms only resize and normalize
    val_transforms = transforms.Compose([
        transforms.Resize(256),
        transforms.CenterCrop(224),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
    ])

    # 2. Load Dataset
    # Wait for the dataset folders to actually exist before throwing errors
    if not os.path.exists(os.path.join(DATASET_DIR, 'train')):
        print(f"Error: {DATASET_DIR}/train not found. Please organize your data and run again.")
        return

    train_dataset = datasets.ImageFolder(os.path.join(DATASET_DIR, 'train'), train_transforms)
    val_dataset = datasets.ImageFolder(os.path.join(DATASET_DIR, 'val'), val_transforms)

    class_names = train_dataset.classes
    num_classes = len(class_names)
    print(f"Found {num_classes} classes: {class_names}")

    # Save class names for inference mapping
    with open(CLASSES_SAVE_PATH, 'w') as f:
        f.write('\n'.join(class_names))

    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True, num_workers=4)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=4)

    # 3. Model Architecture (Transfer Learning)
    # Using MobileNetV3-Large for high accuracy and fast inference
    print("Loading MobileNetV3-Large...")
    model = models.mobilenet_v3_large(weights=models.MobileNet_V3_Large_Weights.DEFAULT)
    
    # Replace final classification layer
    in_features = model.classifier[3].in_features
    model.classifier[3] = nn.Linear(in_features, num_classes)
    model = model.to(device)

    # 4. Loss and Optimizer
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=LEARNING_RATE)
    
    # 5. Training Loop
    best_acc = 0.0

    print("Starting Training...")
    for epoch in range(EPOCHS):
        start_time = time.time()
        
        # Train phase
        model.train()
        running_loss = 0.0
        running_corrects = 0

        for inputs, labels in train_loader:
            inputs, labels = inputs.to(device), labels.to(device)

            optimizer.zero_grad()
            outputs = model(inputs)
            _, preds = torch.max(outputs, 1)
            loss = criterion(outputs, labels)

            loss.backward()
            optimizer.step()

            running_loss += loss.item() * inputs.size(0)
            running_corrects += torch.sum(preds == labels.data)

        train_loss = running_loss / len(train_dataset)
        train_acc = running_corrects.double() / len(train_dataset)

        # Validation phase
        model.eval()
        val_loss = 0.0
        val_corrects = 0

        with torch.no_grad():
            for inputs, labels in val_loader:
                inputs, labels = inputs.to(device), labels.to(device)

                outputs = model(inputs)
                _, preds = torch.max(outputs, 1)
                loss = criterion(outputs, labels)

                val_loss += loss.item() * inputs.size(0)
                val_corrects += torch.sum(preds == labels.data)

        val_loss = val_loss / len(val_dataset)
        val_acc = val_corrects.double() / len(val_dataset)

        time_elapsed = time.time() - start_time
        print(f"Epoch {epoch+1}/{EPOCHS} [{time_elapsed:.0f}s] - "
              f"Train Loss: {train_loss:.4f} Acc: {train_acc:.4f} | "
              f"Val Loss: {val_loss:.4f} Acc: {val_acc:.4f}")

        # Save Best Model
        if val_acc > best_acc:
            best_acc = val_acc
            # Using quantization (dynamic) during export reduces latency for Edge
            model_to_save = torch.quantization.quantize_dynamic(
                model.cpu(), {nn.Linear}, dtype=torch.qint8
            )
            torch.save(model_to_save.state_dict(), MODEL_SAVE_PATH)
            model.to(device) # send back to gpu
            print("Best model updated & quantized.")

    print(f"Training complete. Best Validation Accuracy: {best_acc:.4f}")
    print(f"Quantized Production Model saved to {MODEL_SAVE_PATH}")

if __name__ == "__main__":
    train_model()
