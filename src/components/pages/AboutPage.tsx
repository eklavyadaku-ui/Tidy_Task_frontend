import { motion } from 'motion/react';

export function AboutPage() {
  const team = [
    {
      name: "Harshit Kumar",
      role: "Full Stack Developer",
      avatar: "👨‍💻",
      bio: "Created TidyTask with a passion for helping students manage their workload efficiently."
    },
    {
      name: "AI Integration",
      role: "Powered by Gemini AI",
      avatar: "🤖",
      bio: "Advanced AI technology that understands your tasks and breaks them into actionable steps."
    },
    {
      name: "Community",
      role: "Student-Focused",
      avatar: "👥",
      bio: "Built by students, for students. We understand the challenges of academic life."
    }
  ];

  const values = [
    {
      icon: "💡",
      title: "Innovation",
      description: "Leveraging cutting-edge technology to solve real productivity challenges"
    },
    {
      icon: "🎯",
      title: "Focus",
      description: "Helping students concentrate on what matters most - their success"
    },
    {
      icon: "🤝",
      title: "Accessibility",
      description: "Making powerful task management tools available to everyone"
    },
    {
      icon: "📈",
      title: "Growth",
      description: "Empowering users to achieve their goals and reach their potential"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50 pt-20 pb-20">
      {/* Header */}
      <motion.div
        className="max-w-6xl mx-auto px-6 mb-16"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
          About TidyTask
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl">
          We're on a mission to help students master their productivity and achieve their academic goals through intelligent task management.
        </p>
      </motion.div>

      {/* Mission Section */}
      <motion.div
        className="max-w-6xl mx-auto px-6 mb-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <div className="bg-white rounded-3xl p-12 shadow-lg border border-blue-100">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            TidyTask exists to transform how students approach their work. We believe that with the right tools and AI-powered insights, 
            anyone can break down overwhelming projects into manageable tasks and stay focused on their goals. Our platform combines 
            intuitive design with advanced technology to make productivity not just possible, but enjoyable.
          </p>
        </div>
      </motion.div>

      {/* Core Values */}
      <motion.div
        className="max-w-6xl mx-auto px-6 mb-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Our Core Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {values.map((value, index) => (
            <motion.div
              key={index}
              className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition border border-blue-100"
              whileHover={{ y: -4 }}
            >
              <div className="text-4xl mb-4">{value.icon}</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{value.title}</h3>
              <p className="text-gray-600">{value.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Team Section */}
      <motion.div
        className="max-w-6xl mx-auto px-6 mb-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      >
        <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Meet the Team</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {team.map((member, index) => (
            <motion.div
              key={index}
              className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition border border-blue-100 text-center"
              whileHover={{ scale: 1.05 }}
            >
              <div className="text-6xl mb-4">{member.avatar}</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{member.name}</h3>
              <p className="text-sm font-semibold text-blue-600 mb-4">{member.role}</p>
              <p className="text-gray-600">{member.bio}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Technology Stack */}
      <motion.div
        className="max-w-6xl mx-auto px-6 mb-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.6 }}
      >
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-white">
          <h2 className="text-3xl font-bold mb-8">Built With Modern Technology</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">Frontend</h3>
              <ul className="space-y-2 text-blue-100">
                <li>✓ React with TypeScript</li>
                <li>✓ Framer Motion for animations</li>
                <li>✓ Tailwind CSS for styling</li>
                <li>✓ Vite for fast development</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Backend & AI</h3>
              <ul className="space-y-2 text-blue-100">
                <li>✓ Flask for API</li>
                <li>✓ PostgreSQL database</li>
                <li>✓ Google Gemini AI</li>
                <li>✓ JWT authentication</li>
              </ul>
            </div>
          </div>
        </div>
      </motion.div>

      {/* CTA Section */}
      <motion.div
        className="max-w-6xl mx-auto px-6 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
      >
        <div className="bg-white rounded-3xl p-12 shadow-lg border border-blue-100">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Transform Your Productivity?</h2>
          <p className="text-lg text-gray-600 mb-8">
            Join thousands of students who are already using TidyTask to achieve their goals.
          </p>
          <motion.button
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-3 px-8 rounded-lg transition"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Get Started Today
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
