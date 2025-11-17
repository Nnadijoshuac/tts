'use client'

import { cn } from "@/lib/utils"
import React, { useState, createContext, useContext } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Menu, X, BookOpen, Compass, Settings as SettingsIcon, ChevronLeft, ChevronRight } from "lucide-react"
import { SidebarContent } from './SidebarContent'; // Import SidebarContent as a named export

const SidebarContext = createContext({
  open: false,
  setOpen: () => {},
  isCollapsed: false,
  setIsCollapsed: () => {},
})

export const useSidebar = () => {
  const context = useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider")
  }
  return context
}

export const Sidebar = ({
  children,
  open,
  setOpen,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  return (
    <SidebarContext.Provider value={{ open, setOpen, isCollapsed, setIsCollapsed }}>
      {children}
    </SidebarContext.Provider>
  )
}

export const SidebarBody = (props) => {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...props} />
    </>
  )
}

export const DesktopSidebar = ({
  className,
  children,
  ...props
}) => {
  const { isCollapsed } = useSidebar()
  return (
    <motion.div
      className={cn(
        "h-screen hidden md:flex md:flex-col bg-secondary border-r border-gray-200 flex-shrink-0",
        className
      )}
      animate={{ width: isCollapsed ? "5.5rem" : "18rem" }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export const MobileSidebar = ({
  className,
  children,
  ...props
}) => {
  const { open, setOpen } = useSidebar()

  return (
    <>
      <div
        className={cn(
          "h-16 px-4 py-4 flex flex-row md:hidden items-center justify-between bg-secondary border-b border-gray-200 w-full"
        )}
        {...props}
      >
        <div className="flex justify-end z-20 w-full">
          <Menu
            className="text-foreground cursor-pointer"
            onClick={() => setOpen(!open)}
          />
        </div>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ x: "-100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "-100%", opacity: 0 }}
              transition={{
                duration: 0.3,
                ease: "easeInOut",
              }}
              className={cn(
                "fixed h-full w-full inset-0 bg-background p-10 z-[100]",
                className
              )}
            >
              <div
                className="absolute right-10 top-10 z-50 text-foreground cursor-pointer"
                onClick={() => setOpen(!open)}
              >
                <X />
              </div>
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}

export const SidebarLink = ({
  link,
  className,
  onClick,
  isActive = false,
  ...props
}) => {
  const { isCollapsed } = useSidebar()
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 group/sidebar py-2.5 px-3 rounded-lg transition-colors w-full text-left",
        isActive 
          ? "bg-primary text-primary-foreground font-semibold"
          : "text-foreground/70 hover:bg-accent hover:text-accent-foreground",
        isCollapsed && "justify-center",
        className
      )}
      {...props}
    >
      <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
        {link.icon}
      </div>
      <motion.span 
        animate={{ opacity: isCollapsed ? 0 : 1, width: isCollapsed ? 0 : 'auto' }}
        transition={{ duration: 0.2, delay: 0.1 }}
        className="text-sm whitespace-nowrap overflow-hidden"
      >
        {link.label}
      </motion.span>
    </button>
  )
}

const AnimatedSidebarBody = ({ activeView, onViewChange, onBackToLibrary, children }) => {
  const { isCollapsed, setIsCollapsed, setOpen } = useSidebar();

  const handleViewChange = (view) => {
    if (view === 'library' && activeView === 'reader') {
      onBackToLibrary();
    } else {
      onViewChange(view);
    }
    setOpen(false); // Close mobile sidebar on view change
  };

  return (
    <SidebarBody className="p-4 flex flex-col justify-between h-full">
      <div>
        <div className={cn("flex items-center mb-6", isCollapsed ? "justify-center" : "justify-between")}>
          {!isCollapsed && <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="font-bold text-xl text-primary"
          >
            Serenity
          </motion.h1>}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-full bg-accent hover:bg-gray-200 text-foreground hidden md:block"
          >
            {isCollapsed ? <ChevronRight /> : <ChevronLeft />}
          </button>
        </div>
        {/* Render children instead of mapping over local links */}
        {children}
      </div>
    </SidebarBody>
  );
};

const AnimatedSidebar = (props) => {
  const [open, setOpen] = useState(false);
  return (
    <Sidebar open={open} setOpen={setOpen}>
      {/* Pass SidebarContent as children to AnimatedSidebarBody */}
      <AnimatedSidebarBody {...props}>
        <SidebarContent // This is the component that defines the menu items
          activeView={props.activeView}
          onViewChange={props.onViewChange}
          onBackToLibrary={props.onBackToLibrary}
        />
      </AnimatedSidebarBody>
    </Sidebar>
  );
};

export default AnimatedSidebar;
