import React, { useState, useRef, useEffect } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import { CloseIcon, PlusIcon, MinusIcon } from './icons';
import { getCroppedImg } from '../lib/cropImage';
import 'react-image-crop/dist/ReactCrop.css';

const ImageCropper = ({ imageSrc, onSave, onClose, openFileDialog }) => {
  const [crop, setCrop] = useState({
    unit: '%',
    width: 90,
    aspect: 1,
  });
  const [zoom, setZoom] = useState(1);
  const [completedCrop, setCompletedCrop] = useState(null);
  const imgRef = useRef(null);
  const previewCanvasRef = useRef(null);

  function onImageLoad(e) {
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
    if (!completedCrop || !previewCanvasRef.current || !imgRef.current) return;

    const image = imgRef.current;
    const canvas = previewCanvasRef.current;
    const crop = completedCrop;

    const scaleX = image.naturalWidth / (image.width * zoom);
    const scaleY = image.naturalHeight / (image.height * zoom);
    const ctx = canvas.getContext('2d');

    const pixelRatio = window.devicePixelRatio;

    canvas.width = crop.width * pixelRatio;
    canvas.height = crop.height * pixelRatio;

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.imageSmoothingQuality = 'high';

    ctx.drawImage(
      image,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      crop.width,
      crop.height
    );
  }, [completedCrop, zoom]);

  const handleSave = async () => {
    if (!imgRef.current || !completedCrop) return;

    const croppedImageUrl = await getCroppedImg(
      imgRef.current,
      completedCrop,
      zoom
    );
    onSave(croppedImageUrl);
  };

  const handleChangePhoto = () => {
    onClose();
    setTimeout(openFileDialog, 100);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.1, 3));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.1, 0.5));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full">
        <div className="flex justify-between mb-4">
          <h2 className="text-xl font-bold">Crop Image</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <CloseIcon />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex justify-center gap-4 mb-4">
              <button onClick={handleZoomOut} className="p-2 hover:bg-gray-100 rounded">
                <MinusIcon />
              </button>
              <button onClick={handleZoomIn} className="p-2 hover:bg-gray-100 rounded">
                <PlusIcon />
              </button>
            </div>
            <ReactCrop
              crop={crop}
              onChange={(c) => setCrop(c)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={1}
              circularCrop
            >
              <img
                ref={imgRef}
                src={imageSrc}
                alt="Crop me"
                className="max-w-full transition-transform duration-200"
                style={{ transform: `scale(${zoom})` }}
              />
            </ReactCrop>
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