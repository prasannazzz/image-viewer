import React, { useState, useRef, useEffect } from 'react';
import ReactCrop, { type Crop, type PixelCrop, centerCrop, makeAspectCrop } from 'https://esm.sh/react-image-crop@11.0.10';
import { getCroppedImg } from '../lib/cropImage';
import { CloseIcon } from './icons';

interface ImageCropperProps {
  imageSrc: string;
  onSave: (image: string) => void;
  onClose: () => void;
  openFileDialog: () => void;
}

const ImageCropper: React.FC<ImageCropperProps> = ({ imageSrc, onSave, onClose, openFileDialog }) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    const newCrop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        1,
        width,
        height
      ),
      width,
      height
    );
    setCrop(newCrop);
  }

  useEffect(() => {
    if (
      completedCrop?.width &&
      completedCrop?.height &&
      imgRef.current &&
      previewCanvasRef.current
    ) {
      const image = imgRef.current;
      const canvas = previewCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return;
      }

      const scaleX = image.naturalWidth / image.width;
      const scaleY = image.naturalHeight / image.height;
      const pixelRatio = window.devicePixelRatio;

      canvas.width = completedCrop.width * pixelRatio;
      canvas.height = completedCrop.height * pixelRatio;

      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      ctx.imageSmoothingQuality = 'high';

      ctx.drawImage(
        image,
        completedCrop.x * scaleX,
        completedCrop.y * scaleY,
        completedCrop.width * scaleX,
        completedCrop.height * scaleY,
        0,
        0,
        completedCrop.width,
        completedCrop.height
      );
    }
  }, [completedCrop]);

  const handleSave = async () => {
    if (completedCrop && imgRef.current) {
      try {
        const croppedImage = await getCroppedImg(imgRef.current, completedCrop);
        onSave(croppedImage);
      } catch (e) {
        console.error(e);
      }
    }
  };
  
  const handleChangePhoto = () => {
    onClose();
    setTimeout(openFileDialog, 100);
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl transform transition-all">
        <div className="relative p-6 sm:p-8">
            <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Close"
            >
                <CloseIcon />
            </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-6 sm:px-8">
            {/* Left Side: Adjust Photo */}
            <div>
                <h2 className="text-xl font-bold text-gray-800">Adjust photo</h2>
                <p className="text-sm text-gray-500 mt-1">Drag the box to adjust the position.</p>
                <div className="relative w-full aspect-square mt-4 bg-gray-200 rounded-lg overflow-hidden">
                    <ReactCrop
                      crop={crop}
                      onChange={(_, percentCrop) => setCrop(percentCrop)}
                      onComplete={(c) => setCompletedCrop(c)}
                      aspect={1}
                      circularCrop
                    >
                      <img
                        ref={imgRef}
                        alt="Crop me"
                        src={imageSrc}
                        onLoad={onImageLoad}
                        className="w-full h-full object-contain"
                      />
                    </ReactCrop>
                </div>
                 <p className="text-xs text-gray-500 mt-8">
                    In case you are not satisfied with photo -{' '}
                    <button onClick={handleChangePhoto} className="text-blue-600 font-semibold hover:underline">
                        Change photo
                    </button>
                </p>
            </div>

            {/* Right Side: Preview */}
            <div className="flex flex-col items-center justify-center border-l border-gray-200 pl-8">
                <h2 className="text-xl font-bold text-gray-800">Preview</h2>
                <p className="text-sm text-gray-500 mt-1">This is how your photo will look.</p>
                <div className="relative w-40 h-40 rounded-full overflow-hidden mt-8 bg-gray-200">
                    <canvas
                        ref={previewCanvasRef}
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                        }}
                    />
                </div>
            </div>
        </div>
        <div className="flex justify-end p-6 sm:px-8 sm:py-6">
             <button
                onClick={handleSave}
                className="bg-blue-600 text-white font-bold py-2 px-6 rounded-full hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
                Save photo
            </button>
        </div>
      </div>
    </div>
  );
};

export default ImageCropper;