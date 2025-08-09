import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface WelcomeScreenProps {
  onClose: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onClose }) => {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl flex flex-col items-center justify-center z-[100] p-8 text-center"
      >
        <motion.div
            initial={{ scale: 0.8, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.2 }}
        >
            <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-400 to-purple-400">Луна</span>, это сервис только для тебя и твоей половинки!
            </h1>
            <p className="mt-8 text-sm font-bold uppercase tracking-widest text-slate-400">
                Мэйд бай Вусва
            </p>
        </motion.div>
        <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            onClick={onClose}
            className="mt-12 bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold py-3 px-8 rounded-full transition-all transform hover:scale-105 shadow-lg hover:shadow-fuchsia-500/40"
        >
            ОКЕЙ
        </motion.button>
      </motion.div>
    </AnimatePresence>
  );
};
