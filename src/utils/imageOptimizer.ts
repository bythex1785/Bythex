/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Compresses an image File down to ~0.2 MB (200 KB) for instant photo scrolling.
 */
export async function compressImageTo02MB(file: File): Promise<{ file: File; url: string; sizeMb: number }> {
  return new Promise((resolve) => {
    if (!file.type.startsWith('image/')) {
      resolve({ file, url: URL.createObjectURL(file), sizeMb: Number((file.size / (1024 * 1024)).toFixed(2)) });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        const MAX_DIMENSION = 1200;
        if (width > height && width > MAX_DIMENSION) {
          height = Math.round((height * MAX_DIMENSION) / width);
          width = MAX_DIMENSION;
        } else if (height > MAX_DIMENSION) {
          width = Math.round((width * MAX_DIMENSION) / height);
          height = MAX_DIMENSION;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          const url = URL.createObjectURL(file);
          resolve({ file, url, sizeMb: Number((file.size / (1024 * 1024)).toFixed(2)) });
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        
        const arr = dataUrl.split(',');
        const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        let compressedBlob = new Blob([u8arr], { type: mime });

        if (compressedBlob.size > 220000 && quality > 0.4) {
          quality = 0.6;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
          const arr2 = dataUrl.split(',');
          const bstr2 = atob(arr2[1]);
          let n2 = bstr2.length;
          const u8arr2 = new Uint8Array(n2);
          while (n2--) {
            u8arr2[n2] = bstr2.charCodeAt(n2);
          }
          compressedBlob = new Blob([u8arr2], { type: mime });
        }

        const compressedFile = new File([compressedBlob], file.name.replace(/\.[^/.]+$/, '') + '_0.2mb.jpg', {
          type: 'image/jpeg',
          lastModified: Date.now(),
        });

        const sizeMb = Number((compressedBlob.size / (1024 * 1024)).toFixed(2));
        const url = URL.createObjectURL(compressedFile);

        resolve({ file: compressedFile, url, sizeMb: Math.max(0.1, sizeMb) });
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}
