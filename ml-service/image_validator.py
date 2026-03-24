import cv2
import numpy as np

def validate_image(image_bytes: bytes) -> dict:
    """
    Evaluates raw image bytes against a barrage of strict computer vision
    preprocessing heuristics before permitting expensive deep learning inference.
    
    Returns: { "valid": bool, "reason": str | None }
    """
    # 1. Decoding
    np_arr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    
    if img is None:
        return {"valid": False, "reason": "Corrupted or unreadable image file."}
        
    height, width, _ = img.shape
    
    # 2. Resolution Guarantee
    if height < 224 or width < 224:
        return {
            "valid": False, 
            "reason": f"Resolution too low ({width}x{height}). Minimum required is 224x224."
        }
        
    # Shared Grayscale Conversion
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # 3. Blur Detection (Laplacian Variance)
    # A low variance means there are few edges, indicating a blurry/out-of-focus image
    variance = cv2.Laplacian(gray, cv2.CV_64F).var()
    if variance < 80.0:  # Threshold tuned for typical mobile phone macros
        return {"valid": False, "reason": "Blurry image. Please retake leaving enough distance to focus."}
        
    # 4. Brightness Detection (Mean Pixel Value)
    mean_brightness = np.mean(gray)
    if mean_brightness < 30:
        return {"valid": False, "reason": "Too dark. Ensure the leaf is well-lit."}
    if mean_brightness > 235:
        return {"valid": False, "reason": "Overexposed or washed out frame. Avoid direct harsh glare."}
        
    # 5. Noise Detection (Differential Blurring)
    # Extensively grainy/noisy images (like digital zoom artifacts in low light) have huge pixel diffs
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    noise_ratio = np.mean(np.abs(gray.astype(np.int16) - blurred.astype(np.int16)))
    if noise_ratio > 30.0:
        return {"valid": False, "reason": "Excessive digital noise or grain detected."}
        
    # 6. Leaf Extraction (Basic Color Profile Validation via HSV)
    # Checks if the image actually contains plant matter (greens, yellows, dead browns)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    lower_plant_colors = np.array([15, 20, 20])   # Dying brown/yellow to
    upper_plant_colors = np.array([100, 255, 255]) # Deep healthy greens
    
    mask = cv2.inRange(hsv, lower_plant_colors, upper_plant_colors)
    plant_pixel_ratio = cv2.countNonZero(mask) / (width * height)
    
    if plant_pixel_ratio < 0.05: # If less than 5% of the image belongs to a plant spectrum
        return {"valid": False, "reason": "No identifiable plant or leaf matter detected in the photo."}

    # All checks passed successfully
    return {"valid": True, "reason": None}
