async function verifyAssets() {
  try {
    const res = await fetch('http://localhost:3000/api/assets');
    const data = await res.json();
    console.log('Assets API response:', data);
    console.log('Number of assets:', Object.keys(data).length);
  } catch (e) {
    console.error('Failed to fetch /api/assets. Is the dev server running?', e.message);
  }
}

verifyAssets();
