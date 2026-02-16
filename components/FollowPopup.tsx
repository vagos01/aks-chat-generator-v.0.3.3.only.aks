
import React, { useState, useEffect } from 'react';
import { ExternalLink, Heart } from 'lucide-react';

interface FollowPopupProps {
  onClose: () => void;
}

const FollowPopup: React.FC<FollowPopupProps> = ({ onClose }) => {
  const [avatarUrl, setAvatarUrl] = useState<string>('https://files.kick.com/images/user/6888616/profile_image/conversion/50a33448-7835-46d7-a773-8decd80ad79a-fullsize.webp');

  useEffect(() => {
    const fetchAvatar = async () => {
        try {
            const response = await fetch(`https://api.microlink.io?url=${encodeURIComponent('https://kick.com/nulvo')}&meta=true`);
            const data = await response.json();
            if (data.status === 'success' && data.data) {
                const liveImage = data.data.image?.url || data.data.logo?.url;
                if (liveImage) {
                    setAvatarUrl(liveImage);
                }
            }
        } catch (e) {
            console.error("Failed to fetch Nulvo avatar", e);
        }
    };
    fetchAvatar();
  }, []);
  
  const handleFollowClick = () => {
    setTimeout(() => {
        onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 cursor-wait">
      <div className="w-full max-w-lg bg-[#0B0E0F] border-2 border-kick-green rounded-3xl shadow-[0_0_80px_rgba(83,252,24,0.4)] relative overflow-hidden cursor-default">
        
        <div className="absolute top-0 w-full h-32 bg-gradient-to-b from-kick-green/20 to-transparent pointer-events-none"></div>

        <div className="relative z-10 flex flex-col items-center text-center p-8 pt-12">
         <div className="w-24 h-24 rounded-full border-4 border-kick-green shadow-xl mb-6 overflow-hidden bg-gray-800 relative group">
                <img 
                    src={avatarUrl}
                    alt="Nulvo"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => {
                        e.currentTarget.src = 'https://kick.com/favicon.ico';
                    }}
                />
            </div>
            <h2 className="text-3xl font-black text-white mb-2 tracking-tight uppercase">
              Action Required
            </h2>
            <p className="text-gray-300 mb-8 max-w-xs mx-auto leading-relaxed font-medium">
              To access the simulator, you must follow <strong className="text-kick-green">Nulvo</strong> on Kick.
            </p>

            <a 
              href="https://kick.com/nulvo" 
              target="_blank" 
              rel="noopener noreferrer"
              onClick={handleFollowClick}
              className="w-full bg-kick-green hover:bg-green-400 text-black font-black text-lg py-4 rounded-xl flex items-center justify-center gap-3 transition-transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-kick-green/20 group"
            >
              <Heart className="w-6 h-6 fill-black group-hover:scale-110 transition-transform" />
              FOLLOW NULVO TO ENTER
              <ExternalLink className="w-5 h-5 opacity-60" />
            </a>

            <p className="mt-4 text-[10px] text-gray-600 uppercase tracking-widest">
                Verification Required
            </p>
        </div>
      </div>
    </div>
  );
};

export default FollowPopup;
