import React from 'react';
import { BarChart, Cog, Smartphone, Shield } from 'lucide-react';

const Services = () => {
  const services = [
    {
      icon: BarChart,
      title: 'Business Analytics',
      description: 'Data-driven insights to optimize your business performance and make informed decisions.',
      features: ['Performance Tracking', 'Market Analysis', 'ROI Optimization']
    },
    {
      icon: Cog,
      title: 'Process Automation',
      description: 'Streamline operations with intelligent automation solutions that save time and reduce costs.',
      features: ['Workflow Optimization', 'System Integration', 'Quality Assurance']
    },
    {
      icon: Smartphone,
      title: 'Digital Solutions',
      description: 'Modern web and mobile applications that enhance customer engagement and drive growth.',
      features: ['Web Development', 'Mobile Apps', 'E-commerce']
    },
    {
      icon: Shield,
      title: 'Security & Compliance',
      description: 'Comprehensive security solutions to protect your business and ensure regulatory compliance.',
      features: ['Data Protection', 'Risk Assessment', 'Compliance Audits']
    }
  ];

  return (
    <section id="services" className="section-padding bg-black">
      <div className="container-custom">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-bold gradient-text">Entertainment Categories</h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Discover unlimited entertainment with our premium content library featuring movies, music, novels, and live sports.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8">
          {services.map((service, index) => (
            <div
              key={index}
              className="glass-effect p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 card-hover"
            >
              <div className="w-16 h-16 bg-red-900/20 rounded-xl flex items-center justify-center mb-6">
                <service.icon className="w-8 h-8 text-red-500" />
              </div>

              <h3 className="text-xl font-semibold text-white mb-4">{service.title}</h3>
              <p className="text-gray-300 mb-6">{service.description}</p>

              <ul className="space-y-2">
                {service.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center text-gray-300">
                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-3"></div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;