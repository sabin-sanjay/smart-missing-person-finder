import sys, time
sys.path.insert(0, sys.argv[1])           # backend folder
import cv2, numpy as np
from app import faces

def shrink(path):                          # same as the app: max 800px JPEG q75
    img = cv2.imread(path)
    s = min(1, 800 / max(img.shape[:2]))
    img = cv2.resize(img, (int(img.shape[1]*s), int(img.shape[0]*s)))
    return cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, 75])[1].tobytes()

d = sys.argv[2]
t = time.time(); e1 = faces.get_embeddings(shrink(d + "/img1.jpg")); print(f"img1: {len(e1)} face(s), first call incl. model load {time.time()-t:.1f}s")
t = time.time(); e2 = faces.get_embeddings(shrink(d + "/img2.jpg")); print(f"img2: {len(e2)} face(s), {time.time()-t:.1f}s")
e3 = faces.get_embeddings(shrink(d + "/img3.jpg")); print(f"img3: {len(e3)} face(s)")
print("embedding length:", len(e1[0]))
print(f"same person    (img1 vs img2): {faces.similarity(e1[0], e2[0]):.3f}")
print(f"different      (img1 vs img3): {faces.similarity(e1[0], e3[0]):.3f}")
print(f"different      (img2 vs img3): {faces.similarity(e2[0], e3[0]):.3f}")
print("pgvector round trip ok:", np.allclose(faces.from_pgvector(faces.to_pgvector(e1[0])), e1[0], atol=1e-5))
icon = open(sys.argv[3], "rb").read()
print("no-face photo (app icon):", faces.get_embeddings(icon))
try: faces.get_embeddings(b"not an image")
except ValueError as e: print("garbage file -> ValueError:", e)
