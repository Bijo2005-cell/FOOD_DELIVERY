import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Upload, Image as ImageIcon, X, 
  DollarSign, Clock, ChefHat, Leaf, Drumstick,
  Save, AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

// --- INTERNAL UI COMPONENTS (Copy-Paste Safe) ---

const Card = ({ className, children }) => (
  <div className={`rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm ${className}`}>{children}</div>
);
const CardContent = ({ className, children }) => (
  <div className={`p-6 ${className}`}>{children}</div>
);

const Button = ({ className, variant = "default", size = "default", children, ...props }) => {
  const variants = {
    default: "bg-orange-600 text-white hover:bg-orange-700",
    outline: "border border-slate-200 bg-white hover:bg-slate-50 text-slate-900",
    ghost: "hover:bg-slate-100 hover:text-slate-900",
    secondary: "bg-slate-900 text-white hover:bg-slate-800",
  };
  const sizes = { default: "h-10 px-4 py-2", sm: "h-9 rounded-md px-3", icon: "h-10 w-10" };
  return (
    <button className={`inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

const Input = ({ className, ...props }) => (
  <input className={`flex h-11 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 ${className}`} {...props} />
);

const Label = ({ className, children, ...props }) => (
  <label className={`text-sm font-semibold leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-700 ${className}`} {...props}>{children}</label>
);

const Textarea = ({ className, ...props }) => (
  <textarea className={`flex min-h-[120px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 ${className}`} {...props} />
);

const Select = ({ className, children, ...props }) => (
  <div className="relative">
    <select className={`flex h-11 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 ${className}`} {...props}>
      {children}
    </select>
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
      <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
    </div>
  </div>
);

// --- MAIN PAGE COMPONENT ---

const AddFoodItem = () => {
  const navigate = useNavigate();
  const [imagePreview, setImagePreview] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    type: 'veg', // veg or non-veg
    prepTime: '',
    description: '',
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validation check (basic)
    if (!formData.name || !formData.price || !formData.category) {
      toast.error("Please fill in all required fields.");
      return;
    }
    
    // Simulate API Call
    console.log("Submitting:", { ...formData, image: imagePreview });
    toast.success(`${formData.name} added to menu successfully!`);
    
    // Navigate back after short delay
    setTimeout(() => navigate('/restaurant-dashboard'), 1000);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 lg:p-8">
      
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Add New Item</h1>
            <p className="text-slate-500">Create a new dish for your menu</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          <Button onClick={handleSubmit} className="gap-2 shadow-lg shadow-orange-200">
            <Save className="w-4 h-4" /> Save Item
          </Button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Image Upload */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="overflow-hidden">
            <CardContent className="p-6">
              <Label className="mb-4 block">Item Image</Label>
              
              <div className={`
                relative border-2 border-dashed rounded-xl h-64 flex flex-col items-center justify-center text-center transition-colors
                ${imagePreview ? 'border-orange-200 bg-orange-50' : 'border-slate-300 hover:border-orange-400 hover:bg-slate-50'}
              `}>
                {imagePreview ? (
                  <>
                    <img src={imagePreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover rounded-xl" />
                    <button 
                      onClick={() => setImagePreview(null)}
                      className="absolute top-2 right-2 p-1 bg-white/80 rounded-full hover:bg-red-100 text-slate-600 hover:text-red-600 transition-colors shadow-sm"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </>
                ) : (
                  <label className="cursor-pointer w-full h-full flex flex-col items-center justify-center p-4">
                    <div className="bg-orange-100 p-4 rounded-full mb-3 text-orange-600">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                    <span className="font-semibold text-slate-900">Click to upload</span>
                    <span className="text-xs text-slate-500 mt-1">SVG, PNG, JPG or GIF (max 5MB)</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                  </label>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 border-blue-100">
            <CardContent className="p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-bold mb-1">Photo Tip</p>
                <p>High-quality food images increase sales by up to 30%. Ensure good lighting.</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Form Details */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-8 space-y-6">
              
              {/* Basic Info */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Item Name <span className="text-red-500">*</span></Label>
                  <Input 
                    placeholder="e.g. Chicken Biryani" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Category <span className="text-red-500">*</span></Label>
                  <Select 
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="">Select Category</option>
                    <option value="biryani">Biryani</option>
                    <option value="meals">Meals</option>
                    <option value="breads">Breads</option>
                    <option value="starters">Starters</option>
                    <option value="desserts">Desserts</option>
                    <option value="drinks">Beverages</option>
                  </Select>
                </div>
              </div>

              {/* Price & Time */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Price (₹) <span className="text-red-500">*</span></Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input 
                      type="number" 
                      placeholder="0.00" 
                      className="pl-9"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Preparation Time (min)</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input 
                      type="number" 
                      placeholder="e.g. 20" 
                      className="pl-9" 
                      value={formData.prepTime}
                      onChange={(e) => setFormData({...formData, prepTime: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              {/* Dietary Type */}
              <div className="space-y-3">
                <Label>Dietary Preference</Label>
                <div className="flex gap-4">
                  <label className={`
                    flex-1 relative flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all
                    ${formData.type === 'veg' ? 'border-green-500 bg-green-50' : 'border-slate-200 hover:border-green-200'}
                  `}>
                    <input 
                      type="radio" 
                      name="foodType" 
                      value="veg" 
                      className="sr-only" 
                      checked={formData.type === 'veg'}
                      onChange={() => setFormData({...formData, type: 'veg'})}
                    />
                    <div className="p-2 bg-white rounded-full border border-green-200 text-green-600">
                      <Leaf className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Vegetarian</p>
                      <p className="text-xs text-slate-500">Contains no meat</p>
                    </div>
                    {formData.type === 'veg' && <div className="absolute top-4 right-4 w-3 h-3 rounded-full bg-green-500" />}
                  </label>

                  <label className={`
                    flex-1 relative flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all
                    ${formData.type === 'non-veg' ? 'border-red-500 bg-red-50' : 'border-slate-200 hover:border-red-200'}
                  `}>
                    <input 
                      type="radio" 
                      name="foodType" 
                      value="non-veg" 
                      className="sr-only" 
                      checked={formData.type === 'non-veg'}
                      onChange={() => setFormData({...formData, type: 'non-veg'})}
                    />
                    <div className="p-2 bg-white rounded-full border border-red-200 text-red-600">
                      <Drumstick className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Non-Vegetarian</p>
                      <p className="text-xs text-slate-500">Contains meat/egg</p>
                    </div>
                    {formData.type === 'non-veg' && <div className="absolute top-4 right-4 w-3 h-3 rounded-full bg-red-500" />}
                  </label>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea 
                  placeholder="Describe the dish... (Ingredients, taste profile, etc.)" 
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
                <p className="text-xs text-slate-400 text-right">0/300 characters</p>
              </div>

            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default AddFoodItem;