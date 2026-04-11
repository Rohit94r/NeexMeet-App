"use client";

import { memo } from "react";
import { useRouter } from "next/navigation";
import { 
  UserIcon, 
  CreditCardIcon, 
  LogOutIcon, 
  ChevronRightIcon, 
  SettingsIcon, 
  ShieldCheckIcon,
  HelpCircleIcon,
  MoonIcon
} from "lucide-react";
import { motion } from "framer-motion";

import { authClient } from "@/lib/auth-client";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export const ProfileView = memo(function ProfileView() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const onLogout = () => {
    authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/sign-in");
        }
      }
    })
  }

  if (isPending || !session?.user) {
    return (
      <div className="flex-1 bg-gray-50 flex items-center justify-center min-h-screen">
        <div className="size-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50/50 min-h-screen pb-32">
       {/* Hero / Header */}
       <section className="bg-white border-b border-gray-100 px-6 py-10 rounded-b-[3rem] shadow-sm">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center text-center"
          >
             <div className="relative mb-4 group cursor-pointer">
                <div className="size-28 rounded-[2.5rem] bg-gradient-to-tr from-primary to-primary-foreground p-1 shadow-2xl shadow-primary/20 transition-transform group-hover:scale-105">
                   <div className="bg-white rounded-[2rem] p-0.5 h-full w-full">
                      {session.user.image ? (
                        <Avatar className="size-full rounded-[1.8rem]">
                          <AvatarImage src={session.user.image} className="object-cover" />
                        </Avatar>
                      ) : (
                        <GeneratedAvatar
                          seed={session.user.name}
                          variant="initials"
                          className="size-full rounded-[1.8rem]"
                        />
                      )}
                   </div>
                </div>
                <div className="absolute -bottom-1 -right-1 size-9 bg-primary text-white rounded-2xl border-4 border-white flex items-center justify-center shadow-lg">
                   <SettingsIcon className="size-4" strokeWidth={3} />
                </div>
             </div>
             
             <h2 className="text-2xl font-black text-gray-900 tracking-tight">{session.user.name}</h2>
             <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1 mb-6">{session.user.email}</p>
             
             <div className="flex gap-3 w-full max-w-[280px]">
                <Button className="flex-1 h-12 rounded-2xl font-black text-[10px] tracking-[0.2em] bg-gray-900" onClick={() => authClient.customer.portal()}>
                   BILLING
                </Button>
                <Button variant="outline" className="flex-1 h-12 rounded-2xl font-black text-[10px] tracking-[0.2em] border-gray-100" onClick={onLogout}>
                   LOGOUT
                </Button>
             </div>
          </motion.div>
       </section>

       {/* List of actions */}
       <div className="p-4 mt-6 space-y-6">
          <div className="space-y-2">
             <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-4">Account Settings</h3>
             <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                <ProfileItem icon={UserIcon} label="Personal Information" color="bg-blue-50 text-blue-500" />
                <ProfileItem icon={ShieldCheckIcon} label="Security & Privacy" color="bg-purple-50 text-purple-500" />
                <ProfileItem 
                  icon={MoonIcon} 
                  label="Dark Mode" 
                  color="bg-slate-50 text-slate-500" 
                  action={<Switch className="data-[state=checked]:bg-primary" />} 
                />
             </div>
          </div>

          <div className="space-y-2">
             <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-4">Subscription</h3>
             <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                <ProfileItem 
                  icon={CreditCardIcon} 
                  label="Plan: Pro Monthly" 
                  color="bg-amber-50 text-amber-500" 
                  onClick={() => authClient.customer.portal()}
                />
             </div>
          </div>

          <div className="space-y-2">
             <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-4">Support</h3>
             <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                <ProfileItem icon={HelpCircleIcon} label="Help & Resources" color="bg-gray-50 text-gray-400" />
                <ProfileItem icon={LogOutIcon} label="Sign Out Permanently" color="bg-red-50 text-red-500" onClick={onLogout} hideChevron />
             </div>
          </div>
       </div>
    </div>
  );
});

const ProfileItem = ({ 
  icon: Icon, 
  label, 
  color, 
  action, 
  onClick,
  hideChevron = false 
}: { 
  icon: React.ElementType; 
  label: string; 
  color: string; 
  action?: React.ReactNode;
  onClick?: () => void;
  hideChevron?: boolean;
}) => (
  <button 
    onClick={onClick}
    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 active:bg-gray-100 transition-all border-b border-gray-50 last:border-none group"
  >
     <div className="flex items-center gap-3">
        <div className={cn("size-10 rounded-xl flex items-center justify-center transition-transform group-active:scale-95", color)}>
           <Icon className="size-5" />
        </div>
        <span className="font-bold text-gray-700 text-sm tracking-tight">{label}</span>
     </div>
     {action ? (
       <div onClick={(e) => e.stopPropagation()}>{action}</div>
     ) : (
       !hideChevron && <ChevronRightIcon className="size-4 text-gray-300 group-hover:translate-x-1 transition-transform" />
     )}
  </button>
);
