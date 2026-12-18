export function suggestCategoryAndPriority(text: string): {
  category: string;
  priority: "LOW" | "MEDIUM" | "CRITICAL";
} {
  const t = text.toLowerCase();
  if (
    t.includes("წყალ") ||
    t.includes("water") ||
    t.includes("მილი") ||
    t.includes("სანიაღვრე")
  ) {
    return { category: "წყალმომარაგება / სანიაღვრე", priority: "CRITICAL" };
  }
  if (
    t.includes("ნაგავ") ||
    t.includes("waste") ||
    t.includes("ბუნკერ") ||
    t.includes("დასუფ")
  ) {
    return { category: "დასუფთავება / ნარჩენები", priority: "MEDIUM" };
  }
  if (t.includes("განათ") || t.includes("ლამპიონ") || t.includes("light")) {
    return { category: "გარე განათება", priority: "MEDIUM" };
  }
  if (
    t.includes("გზა") ||
    t.includes("ორმო") ||
    t.includes("ასფალტ") ||
    t.includes("road")
  ) {
    return { category: "საგზაო ინფრასტრუქტურა", priority: "CRITICAL" };
  }
  if (
    t.includes("ხე") ||
    t.includes("სკვერ") ||
    t.includes("პარკ") ||
    t.includes("green")
  ) {
    return { category: "გამწვანება / სკვერები", priority: "LOW" };
  }
  return { category: "სხვა", priority: "MEDIUM" };
}

export async function uploadToCloudinary(file: File): Promise<string | null> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  if (!cloudName || !preset) return null;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", preset);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  return data.secure_url || null;
}

export function getUserGPS(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation not supported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err)
    );
  });
}