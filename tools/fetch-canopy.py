"""One-metre canopy heights of the estate from the open Meta / WRI map (CC BY 4.0), read straight out of the public file.
Writes photos/canopy.npz: h (metres) on the one-metre grid that trees.py uses. Needs rasterio."""
import os, math, sys
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif', GDAL_HTTP_TIMEOUT='40')
import numpy as np, rasterio
from rasterio.windows import from_bounds
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
LAT, LON, KX, KZ, X0, Z0, W, H = 47.5686801, 19.0554418, 75108, 111180, -560, -470, 1080, 860
def quadkey(lat, lon, z):
    n = 2 ** z; x = int((lon + 180) / 360 * n); y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    return ''.join(str((x >> i & 1) + 2 * (y >> i & 1)) for i in range(z - 1, -1, -1))
M = 6378137.0; mx = lambda lon: math.radians(lon) * M; my = lambda lat: math.asinh(math.tan(math.radians(lat))) * M
url = f'https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/{quadkey(LAT, LON, 9)}.tif'; print(url)
with rasterio.open('/vsicurl/' + url) as f:
    print(f.crs, f.shape, f.res, f.dtypes, f.nodata)
    l, r, t, b = mx(LON + X0 / KX), mx(LON + (X0 + W) / KX), my(LAT - Z0 / KZ), my(LAT - (Z0 + H) / KZ)
    a = f.read(1, window=from_bounds(l, b, r, t, f.transform), out_shape=(H, W), resampling=rasterio.enums.Resampling.bilinear, boundless=True, fill_value=0)
print(a.shape, a.min(), a.max(), 'share over 3 m', (a > 3).mean()); np.savez_compressed(R + 'photos/canopy.npz', h=a.astype(np.float32))
