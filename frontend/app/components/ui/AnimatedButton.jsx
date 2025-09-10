'use client'

import { motion } from 'framer-motion'
import { forwardRef } from 'react'

const buttonVariants = {
  primary: {
    base: "bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 text-white shadow-lg shadow-blue-500/25",
    hover: "from-blue-700 via-blue-800 to-blue-900 shadow-xl shadow-blue-500/40",
  },
  secondary: {
    base: "bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 shadow-lg shadow-gray-500/10 border border-gray-300",
    hover: "from-gray-200 to-gray-300 shadow-xl shadow-gray-500/20",
  },
  success: {
    base: "bg-gradient-to-r from-green-600 via-green-700 to-green-800 text-white shadow-lg shadow-green-500/25",
    hover: "from-green-700 via-green-800 to-green-900 shadow-xl shadow-green-500/40",
  },
  danger: {
    base: "bg-gradient-to-r from-red-600 via-red-700 to-red-800 text-white shadow-lg shadow-red-500/25",
    hover: "from-red-700 via-red-800 to-red-900 shadow-xl shadow-red-500/40",
  },
  warning: {
    base: "bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white shadow-lg shadow-amber-500/25",
    hover: "from-amber-600 via-amber-700 to-amber-800 shadow-xl shadow-amber-500/40",
  },
  ghost: {
    base: "bg-transparent hover:bg-white/10 backdrop-blur-sm border border-white/20 text-gray-700",
    hover: "bg-white/20 border-white/30",
  },
  glass: {
    base: "bg-white/10 backdrop-blur-md border border-white/20 text-white shadow-lg",
    hover: "bg-white/20 border-white/30 shadow-xl",
  }
}

const sizeVariants = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
  xl: "px-8 py-4 text-lg",
}

const AnimatedButton = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  onClick,
  ...props
}, ref) => {
  const baseClasses = `
    relative inline-flex items-center justify-center font-semibold
    rounded-xl transition-all duration-300 ease-out
    focus:outline-none focus:ring-4 focus:ring-opacity-50
    disabled:opacity-50 disabled:cursor-not-allowed
    overflow-hidden group
    ${sizeVariants[size]}
    ${buttonVariants[variant]?.base}
    ${className}
  `

  return (
    <motion.button
      ref={ref}
      className={baseClasses}
      disabled={disabled || loading}
      onClick={onClick}
      whileHover={disabled ? {} : { 
        scale: 1.02,
        y: -1,
      }}
      whileTap={disabled ? {} : { 
        scale: 0.98,
        y: 0,
      }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 25
      }}
      {...props}
    >
      {/* Shimmer effect */}
      <div className="absolute inset-0 -top-1 -bottom-1 bg-gradient-to-r from-transparent via-white/20 to-transparent 
                      transform translate-x-[-100%] group-hover:translate-x-[100%] 
                      transition-transform duration-1000 ease-in-out" />
      
      {/* Ripple effect container */}
      <div className="absolute inset-0 overflow-hidden rounded-xl">
        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 
                        transform scale-x-0 group-active:scale-x-100 transition-transform origin-left duration-300" />
      </div>

      <div className="relative z-10 flex items-center justify-center gap-2">
        {loading ? (
          <>
            <motion.div
              className="w-4 h-4 border-2 border-current border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
            <span>Loading...</span>
          </>
        ) : (
          <>
            {leftIcon && (
              <motion.span
                initial={{ x: -5, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                {leftIcon}
              </motion.span>
            )}
            
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
            >
              {children}
            </motion.span>
            
            {rightIcon && (
              <motion.span
                initial={{ x: 5, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                {rightIcon}
              </motion.span>
            )}
          </>
        )}
      </div>

      {/* Focus ring */}
      <div className="absolute inset-0 rounded-xl ring-2 ring-transparent 
                      focus-within:ring-blue-500/50 transition-all duration-300" />
    </motion.button>
  )
})

AnimatedButton.displayName = 'AnimatedButton'

export default AnimatedButton
