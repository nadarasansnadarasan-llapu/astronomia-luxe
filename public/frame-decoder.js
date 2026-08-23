self.onmessage = async ({ data: { src, index } }) => {
  try {
    const response = await fetch(src);
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob);
    self.postMessage({ index, bitmap }, [bitmap]);
  } catch { self.postMessage({ index, failed: true }); }
};
