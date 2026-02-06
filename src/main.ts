import './style.css'
import { QRGenerator } from './qr-generator'
import type { QRConfig } from './qr-generator'

document.addEventListener('DOMContentLoaded', () => {
  const dataInput = document.getElementById('qr-data') as HTMLInputElement;
  const sizeSelect = document.getElementById('qr-size') as HTMLSelectElement;
  const styleRadios = document.getElementsByName('style') as NodeListOf<HTMLInputElement>;
  const centerEnabled = document.getElementById('center-enabled') as HTMLInputElement;
  const centerOptions = document.getElementById('center-options') as HTMLDivElement;
  const centerSizeSelect = document.getElementById('center-size') as HTMLSelectElement;
  const centerImageInput = document.getElementById('center-image') as HTMLInputElement;
  const generateBtn = document.getElementById('generate-btn') as HTMLButtonElement;
  const downloadPngBtn = document.getElementById('download-png') as HTMLButtonElement;
  const downloadSvgBtn = document.getElementById('download-svg') as HTMLButtonElement;
  const qrPreview = document.getElementById('qr-preview') as HTMLDivElement;

  let qrGenerator: QRGenerator | null = null;
  let centerImageData: string | undefined = undefined;

  // Toggle center options visibility
  centerEnabled.addEventListener('change', () => {
    centerOptions.classList.toggle('hidden', !centerEnabled.checked);
  });

  // Handle image upload
  centerImageInput.addEventListener('change', (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        centerImageData = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  });

  const getStyle = (): 'pixelated' | 'dots' => {
    let style: 'pixelated' | 'dots' = 'pixelated';
    styleRadios.forEach(radio => {
      if (radio.checked) style = radio.value as 'pixelated' | 'dots';
    });
    return style;
  };

  const getConfig = (): QRConfig => {
    return {
      data: dataInput.value || 'https://sanahuja.dev',
      size: sizeSelect.value as 'small' | 'medium' | 'large',
      style: getStyle(),
      centerConfig: {
        enabled: centerEnabled.checked,
        size: centerSizeSelect.value as 'small' | 'medium' | 'large',
        shape: 'circle', // For simplicity in this version
        imageData: centerImageData
      }
    };
  };

  generateBtn.addEventListener('click', () => {
    try {
      const config = getConfig();
      if (!qrGenerator) {
        qrGenerator = new QRGenerator(config);
        qrGenerator.render(qrPreview);
      } else {
        qrGenerator.update(config);
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Error generando el QR');
    }
  });

  downloadPngBtn.addEventListener('click', () => {
    if (qrGenerator) qrGenerator.download('png');
    else alert('Primero genera un código QR');
  });

  downloadSvgBtn.addEventListener('click', () => {
    if (qrGenerator) qrGenerator.download('svg');
    else alert('Primero genera un código QR');
  });
});