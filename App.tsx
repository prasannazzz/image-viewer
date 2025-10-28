
import React, { useState, useRef } from 'react';
import ImageCropper from './components/ImageCropper';
import { CameraIcon } from './components/icons';

const App: React.FC = () => {
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(
    'https://picsum.photos/id/237/200/200'
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        setImageToCrop(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (croppedImg: string) => {
    setCroppedImage(croppedImg);
    setImageToCrop(null);
    if(fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    setImageToCrop(null);
    if(fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const triggerFileInput = () => {
      fileInputRef.current?.click();
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800">Profile Photo Editor</h1>
        <p className="text-gray-600 mt-2">Upload and crop your perfect profile picture.</p>
      </div>

      <div className="relative group w-48 h-48">
        <img
          src={croppedImage || 'https://picsum.photos/id/237/200/200'}
          alt="Profile"
          className="w-48 h-48 rounded-full object-cover shadow-lg border-4 border-white"
        />
        <div 
          className="absolute inset-0 rounded-full bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          onClick={triggerFileInput}
        >
          <div className="text-white text-center">
            <CameraIcon />
            <p className="mt-1 text-sm font-semibold">Change Photo</p>
          </div>
        </div>
      </div>
      
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
      />

      {imageToCrop && (
        <ImageCropper
          imageSrc={imageToCrop}
          onSave={handleSave}
          onClose={handleClose}
          openFileDialog={triggerFileInput}
        />
      )}
    </div>
  );
};

export default App;
