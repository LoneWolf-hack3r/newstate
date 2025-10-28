import React from 'react';
import { Target, Users, Lightbulb, Award } from 'lucide-react';

const About = () => {
  const features = [
    {
      icon: Target,
      title: 'Strategic Focus',
      description: 'We align every solution with your business objectives and long-term goals.'
    },
    {
      icon: Users,
      title: 'Expert Team',
      description: 'Our professionals bring years of industry experience to every project.'
    },
    {
      icon: Lightbulb,
      title: 'Innovation',
      description: 'Cutting-edge solutions that keep you ahead of the competition.'
    },
    {
      icon: Award,
      title: 'Proven Results',
      description: 'Track record of delivering measurable business value and growth.'
    }
  ];

  return (
    <section id="about" className="section-padding bg-gray-900">
      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <img
              src="https://images.unsplash.com/photo-1489599735734-79b4d4c4b5b8?w=800&h=600&fit=crop&crop=center"
              alt="Professional workspace"
              className="rounded-2xl shadow-xl w-full"
            />
          </div>

          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-bold gradient-text">
                About NEWSTATE
              </h2>
              <p className="text-lg text-gray-300 leading-relaxed">
                NEWSTATE is your ultimate entertainment destination, bringing together movies, music, novels, and live sports in one seamless platform. With millions of users worldwide, we deliver premium content across all devices.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              {features.map((feature, index) => (
                <div key={index} className="space-y-3">
                  <div className="w-12 h-12 bg-red-900/20 rounded-lg flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-red-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
                  <p className="text-gray-300">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
