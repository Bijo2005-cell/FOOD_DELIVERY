import React from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Clock, MapPin, Phone, Award, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const RestaurantDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const restaurant = {
    id: 1,
    name: "Amma's Kitchen",
    image: 'https://images.unsplash.com/photo-1632104667384-06f58cb7ad44?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwzfHxLZXJhbGElMjBmb29kfGVufDB8fHx8MTc2NTI3MzA4Mnww&ixlib=rb-4.1.0&q=85',
    rating: 4.8,
    reviews: 523,
    cuisine: 'Traditional Kerala',
    deliveryTime: '25-35 mins',
    location: 'Fort Kochi, Kochi',
    phone: '+91 98765 43210',
    verified: true,
    description: 'Authentic home-cooked Kerala meals prepared by certified home chefs. Experience the true taste of God\'s Own Country.',
    specialties: ['Sadhya', 'Fish Curry', 'Appam', 'Puttu']
  };

  const popularDishes = [
    {
      id: 1,
      name: 'Kerala Sadhya',
      price: 299,
      image: 'https://images.unsplash.com/photo-1678781416302-d59ed9ed46d0?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwxfHxLZXJhbGElMjBmb29kfGVufDB8fHx8MTc2NTI3MzA4Mnww&ixlib=rb-4.1.0&q=85',
      rating: 4.9,
      isVeg: true
    },
    {
      id: 2,
      name: 'Fish Curry Meals',
      price: 250,
      image: 'https://images.unsplash.com/photo-1620894580123-466ad3a0ca06?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwyfHxLZXJhbGElMjBmb29kfGVufDB8fHx8MTc2NTI3MzA4Mnww&ixlib=rb-4.1.0&q=85',
      rating: 4.8,
      isVeg: false
    },
    {
      id: 3,
      name: 'Appam with Stew',
      price: 180,
      image: 'https://images.unsplash.com/photo-1722698030083-75d1d50cabe4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHw0fHxLZXJhbGElMjBmb29kfGVufDB8fHx8MTc2NTI3MzA4Mnww&ixlib=rb-4.1.0&q=85',
      rating: 4.7,
      isVeg: true
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-24">
        {/* Hero Section */}
        <div className="relative h-96 overflow-hidden">
          <img 
            src={restaurant.image} 
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-8">
            <div className="container mx-auto">
              <Button
                variant="ghost"
                onClick={() => navigate('/menu')}
                className="mb-4 text-primary-foreground hover:bg-primary-foreground/10"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Menu
              </Button>
              <div className="flex items-center gap-3 mb-3">
                <h1 className="text-4xl lg:text-5xl font-bold text-primary-foreground">
                  {restaurant.name}
                </h1>
                {restaurant.verified && (
                  <Badge className="bg-accent text-accent-foreground">
                    <Award className="w-4 h-4 mr-1" />
                    Verified
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-primary-foreground">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-accent text-accent" />
                  <span className="font-semibold">{restaurant.rating}</span>
                  <span className="text-primary-foreground/80">({restaurant.reviews} reviews)</span>
                </div>
                <span className="text-primary-foreground/60">•</span>
                <span>{restaurant.cuisine}</span>
                <span className="text-primary-foreground/60">•</span>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{restaurant.deliveryTime}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 py-16">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* About */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h2 className="text-2xl font-bold text-primary mb-4">About</h2>
                <p className="text-muted-foreground leading-relaxed">{restaurant.description}</p>
              </motion.div>

              {/* Specialties */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <h2 className="text-2xl font-bold text-primary mb-4">Specialties</h2>
                <div className="flex flex-wrap gap-3">
                  {restaurant.specialties.map((specialty, index) => (
                    <Badge key={index} variant="outline" className="px-4 py-2 text-base">
                      {specialty}
                    </Badge>
                  ))}
                </div>
              </motion.div>

              {/* Popular Dishes */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h2 className="text-2xl font-bold text-primary mb-6">Popular Dishes</h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  {popularDishes.map((dish) => (
                    <Card key={dish.id} className="overflow-hidden hover-lift group">
                      <div className="relative h-48">
                        <img 
                          src={dish.image} 
                          alt={dish.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <Badge 
                          className={`absolute top-3 left-3 ${
                            dish.isVeg 
                              ? 'bg-primary text-primary-foreground' 
                              : 'bg-secondary text-secondary-foreground'
                          }`}
                        >
                          {dish.isVeg ? '🌿 Veg' : '🍗 Non-Veg'}
                        </Badge>
                      </div>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-bold text-primary">{dish.name}</h3>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-accent text-accent" />
                            <span className="text-sm font-semibold">{dish.rating}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-xl font-bold text-secondary">₹{dish.price}</p>
                          <Button 
                            size="sm"
                            onClick={() => navigate('/menu')}
                            className="bg-primary hover:bg-primary-glow text-primary-foreground"
                          >
                            Add
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Card className="border-2 sticky top-32">
                <CardContent className="p-6 space-y-6">
                  <div>
                    <h3 className="font-bold text-primary mb-4">Contact Information</h3>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">{restaurant.location}</p>
                          <p className="text-sm text-muted-foreground">Kochi, Kerala</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5 text-primary" />
                        <p className="font-medium">{restaurant.phone}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-primary" />
                        <div>
                          <p className="font-medium">Open Now</p>
                          <p className="text-sm text-muted-foreground">9:00 AM - 10:00 PM</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={() => navigate('/menu')}
                    className="w-full bg-secondary hover:bg-secondary-light text-secondary-foreground py-6"
                  >
                    View Full Menu
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default RestaurantDetails;
