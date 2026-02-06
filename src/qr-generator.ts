import QRCodeStyling from 'qr-code-styling';
import type { 
  Options, 
  ErrorCorrectionLevel, 
  DotType
} from 'qr-code-styling';

export interface QRConfig {
  data: string;
  size: 'small' | 'medium' | 'large';
  style: 'pixelated' | 'dots';
  centerConfig?: {
    enabled: boolean;
    size: 'small' | 'medium' | 'large';
    shape: 'circle' | 'square';
    imageData?: string;
  };
}

const SIZE_MAP = {
  small: 256,
  medium: 512,
  large: 1024
} as const;

const CENTER_SIZE_MAP = {
  small: 0.15,
  medium: 0.25,
  large: 0.35
} as const;

const QR_LIMITS = {
  L: 2953,
  M: 2331,
  Q: 1663,
  H: 1273
};

export class QRGenerator {
  private config: QRConfig;
  private qrInstance: QRCodeStyling;
  
  constructor(config: QRConfig) {
    this.config = this.validateAndNormalize(config);
    this.qrInstance = this.createQR();
  }
  
  private validateAndNormalize(config: QRConfig): QRConfig {
    const errorLevel: ErrorCorrectionLevel = config.centerConfig?.enabled ? 'Q' : 'M';
    if (config.data.length > QR_LIMITS[errorLevel]) {
      throw new Error(`Input too long for error level ${errorLevel}`);
    }
    return config;
  }
  
  private createQR() {
    const pixelSize = SIZE_MAP[this.config.size];
    const centerSize = this.config.centerConfig?.enabled
      ? CENTER_SIZE_MAP[this.config.centerConfig.size]
      : 0;
    
    const options: Options = {
      width: pixelSize,
      height: pixelSize,
      data: this.config.data,
      dotsOptions: {
        type: (this.config.style === 'dots' ? 'dots' : 'square') as DotType,
        color: '#000000'
      },
      image: this.config.centerConfig?.enabled ? this.config.centerConfig.imageData : undefined,
      imageOptions: {
        imageSize: centerSize,
        margin: 5,
        hideBackgroundDots: true
      },
      qrOptions: {
        errorCorrectionLevel: (this.config.centerConfig?.enabled ? 'Q' : 'M') as ErrorCorrectionLevel
      },
      backgroundOptions: {
        color: '#FFFFFF'
      }
    };

    return new QRCodeStyling(options);
  }
  
  render(container: HTMLElement) {
    container.innerHTML = '';
    this.qrInstance.append(container);
  }
  
  async download(format: 'png' | 'svg' = 'png') {
    await this.qrInstance.download({
      name: `qr-${Date.now()}`,
      extension: format
    });
  }

  update(config: QRConfig) {
    this.config = this.validateAndNormalize(config);
    const pixelSize = SIZE_MAP[this.config.size];
    const centerSize = this.config.centerConfig?.enabled
      ? CENTER_SIZE_MAP[this.config.centerConfig.size]
      : 0;

    this.qrInstance.update({
      width: pixelSize,
      height: pixelSize,
      data: this.config.data,
      dotsOptions: {
        type: (this.config.style === 'dots' ? 'dots' : 'square') as DotType,
        color: '#000000'
      },
      image: this.config.centerConfig?.enabled ? this.config.centerConfig.imageData : undefined,
      imageOptions: {
        imageSize: centerSize,
        margin: 5,
        hideBackgroundDots: true
      },
      qrOptions: {
        errorCorrectionLevel: (this.config.centerConfig?.enabled ? 'Q' : 'M') as ErrorCorrectionLevel
      }
    });
  }
}