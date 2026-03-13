import React, { useState, useMemo, useEffect } from "react";
import { 
  Search, 
  Play, 
  Gamepad2, 
  Heart, 
  ThumbsUp, 
  ThumbsDown, 
  Maximize2, 
  ArrowLeft,
  Share2,
  Star,
  CheckCircle2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { GAMES, type Game } from "./games";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [view, setView] = useState<"home" | "player">("home");
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [showCopyToast, setShowCopyToast] = useState(false);
  
  // Persistence states
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    const saved = localStorage.getItem("waves_bookmarks");
    return saved ? JSON.parse(saved) : [];
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("waves_favorites");
    return saved ? JSON.parse(saved) : [];
  });
  
  const [likes, setLikes] = useState<Record<string, "like" | "dislike" | null>>(() => {
    const saved = localStorage.getItem("waves_likes");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("waves_bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem("waves_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("waves_likes", JSON.stringify(likes));
  }, [likes]);

  const filteredGames = useMemo(() => {
    return GAMES.filter((game) =>
      game.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const bookmarkedGames = useMemo(() => {
    return GAMES.filter((game) => bookmarks.includes(game.id));
  }, [bookmarks]);

  const favoritedGames = useMemo(() => {
    return GAMES.filter((game) => favorites.includes(game.id));
  }, [favorites]);

  const [isIframeLoading, setIsIframeLoading] = useState(true);

  useEffect(() => {
    if (view === "player") {
      setIsIframeLoading(true);
    }
  }, [view, selectedGame]);

  const handleGameSelect = (game: Game) => {
    setSelectedGame(game);
    setView("player");
    setIsIframeLoading(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleBookmark = (id: string) => {
    setBookmarks(prev => 
      prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]
    );
  };

  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const handleLike = (id: string, type: "like" | "dislike") => {
    setLikes(prev => ({
      ...prev,
      [id]: prev[id] === type ? null : type
    }));
  };

  const handleBack = () => {
    setView("home");
    setSelectedGame(null);
  };

  const handleShare = async () => {
    if (!selectedGame) return;
    const shareData = {
      title: `Play ${selectedGame.title} on WAVES`,
      text: `Check out this awesome game on WAVES!`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShowCopyToast(true);
        setTimeout(() => setShowCopyToast(false), 2000);
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black font-sans overflow-x-hidden">
      <AnimatePresence mode="wait">
        {view === "home" ? (
          <motion.div
            key="home"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="p-4 md:p-8"
          >
            {/* Header */}
            <header className="max-w-7xl mx-auto mb-16 flex flex-col items-center gap-8 pt-12">
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <h1 className="text-8xl font-black tracking-tighter italic bg-gradient-to-b from-white to-white/20 bg-clip-text text-transparent">WAVES</h1>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative group w-full max-w-xl"
              >
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={22} />
                <input
                  type="text"
                  placeholder="Search your favorite games..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-3xl py-5 pl-14 pr-6 text-lg focus:outline-none focus:ring-2 focus:ring-white/20 focus:bg-white/10 transition-all placeholder:text-white/10"
                />
              </motion.div>
            </header>

            <main className="max-w-7xl mx-auto space-y-24 pb-20">
              {/* Favorites Section */}
              {favoritedGames.length > 0 && !searchQuery && (
                <section>
                  <div className="flex items-center gap-3 mb-8">
                    <Star className="text-yellow-400 fill-yellow-400" size={24} />
                    <h2 className="text-2xl font-bold tracking-tight uppercase">Favorites</h2>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                    {favoritedGames.map((game, idx) => (
                      <GameCard key={game.id} game={game} index={idx} onClick={() => handleGameSelect(game)} />
                    ))}
                  </div>
                </section>
              )}

              {/* Bookmarks Section */}
              {bookmarkedGames.length > 0 && !searchQuery && (
                <section>
                  <div className="flex items-center gap-3 mb-8">
                    <Heart className="text-red-500 fill-red-500" size={24} />
                    <h2 className="text-2xl font-bold tracking-tight uppercase">Bookmarks</h2>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                    {bookmarkedGames.map((game, idx) => (
                      <GameCard key={game.id} game={game} index={idx} onClick={() => handleGameSelect(game)} />
                    ))}
                  </div>
                </section>
              )}

              {/* All Games Section */}
              <section>
                <div className="flex items-center gap-3 mb-8">
                  <Gamepad2 className="text-white/40" size={24} />
                  <h2 className="text-2xl font-bold tracking-tight uppercase">
                    {searchQuery ? `Results for "${searchQuery}"` : "All Games"}
                  </h2>
                </div>
                
                {filteredGames.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                    {filteredGames.map((game, index) => (
                      <GameCard 
                        key={game.id} 
                        game={game} 
                        index={index}
                        onClick={() => handleGameSelect(game)} 
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-white/40">
                    <Gamepad2 size={64} className="mb-4 opacity-20" />
                    <p className="text-xl">No games found matching your search.</p>
                  </div>
                )}
              </section>
            </main>

            {/* Footer */}
            <footer className="max-w-7xl mx-auto mt-32 pt-12 pb-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-end gap-8 text-white/40 text-sm">
              <div className="flex flex-col gap-2">
                <p className="text-white/60 font-medium text-lg tracking-tight">share witeh your friends</p>
                <p>© 2026 WAVES. All games are property of their respective owners.</p>
              </div>
              <div className="flex gap-8">
                <a href="#" className="hover:text-white transition-colors uppercase tracking-widest text-xs font-bold">Privacy</a>
                <a href="#" className="hover:text-white transition-colors uppercase tracking-widest text-xs font-bold">Terms</a>
                <a href="#" className="hover:text-white transition-colors uppercase tracking-widest text-xs font-bold">Contact</a>
              </div>
            </footer>
          </motion.div>
        ) : (
          <motion.div
            key="player"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="min-h-screen flex flex-col bg-[#050505]"
          >
            {/* Player Header */}
            <header className="p-4 md:p-6 flex items-center justify-between border-b border-white/10 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleBack}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors flex items-center gap-2 group"
                >
                  <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
                  <span className="hidden md:block font-bold text-sm tracking-widest">BACK</span>
                </button>
                <div className="h-6 w-[1px] bg-white/10 hidden md:block" />
                <h2 className="text-xl font-bold tracking-tight truncate max-w-[150px] md:max-w-md">
                  {selectedGame?.title}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleShare}
                  className="p-3 hover:bg-white/10 rounded-full transition-colors relative"
                >
                  <Share2 size={20} />
                  <AnimatePresence>
                    {showCopyToast && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full mt-2 right-0 bg-white text-black text-[10px] font-bold px-2 py-1 rounded whitespace-nowrap flex items-center gap-1"
                      >
                        <CheckCircle2 size={10} /> COPIED
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </header>

            {/* Game Container */}
            <main className="flex-1 flex flex-col items-center p-4 md:p-8 gap-8 max-w-7xl mx-auto w-full">
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="relative w-full aspect-video bg-zinc-900 rounded-[2rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)] border border-white/5"
              >
                <AnimatePresence>
                  {isIframeLoading && (
                    <motion.div 
                      initial={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-10 bg-zinc-900 flex flex-col items-center justify-center gap-4"
                    >
                      <div className="w-12 h-12 border-4 border-white/10 border-t-white rounded-full animate-spin" />
                      <p className="text-white/20 font-bold tracking-widest text-xs animate-pulse uppercase">Loading Game...</p>
                    </motion.div>
                  )}
                </AnimatePresence>
                <iframe
                  src={selectedGame?.url}
                  className="w-full h-full border-none"
                  allow="autoplay; fullscreen; keyboard"
                  title={selectedGame?.title}
                  onLoad={() => setIsIframeLoading(false)}
                />
              </motion.div>

              {/* Controls Bar */}
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="w-full flex flex-wrap items-center justify-between gap-6 p-6 bg-white/5 border border-white/10 rounded-[2rem] backdrop-blur-md"
              >
                <div className="flex flex-wrap items-center gap-4">
                  {/* Like/Dislike */}
                  <div className="flex items-center bg-black/40 rounded-2xl p-1 border border-white/5">
                    <button 
                      onClick={() => selectedGame && handleLike(selectedGame.id, "like")}
                      className={cn(
                        "flex items-center gap-2 px-6 py-3 rounded-xl transition-all",
                        likes[selectedGame?.id || ""] === "like" 
                          ? "bg-white text-black" 
                          : "hover:bg-white/10 text-white/60 hover:text-white"
                      )}
                    >
                      <ThumbsUp size={20} className={likes[selectedGame?.id || ""] === "like" ? "fill-black" : ""} />
                      <span className="font-bold text-sm tracking-widest">LIKE</span>
                    </button>
                    <button 
                      onClick={() => selectedGame && handleLike(selectedGame.id, "dislike")}
                      className={cn(
                        "flex items-center gap-2 px-4 py-3 rounded-xl transition-all",
                        likes[selectedGame?.id || ""] === "dislike" 
                          ? "bg-red-500 text-white" 
                          : "hover:bg-white/10 text-white/60 hover:text-white"
                      )}
                    >
                      <ThumbsDown size={20} className={likes[selectedGame?.id || ""] === "dislike" ? "fill-white" : ""} />
                    </button>
                  </div>

                  {/* Favorite Button */}
                  <button 
                    onClick={() => selectedGame && toggleFavorite(selectedGame.id)}
                    className={cn(
                      "flex items-center gap-2 px-8 py-4 rounded-2xl border transition-all font-bold text-sm tracking-widest",
                      favorites.includes(selectedGame?.id || "")
                        ? "bg-yellow-400/10 border-yellow-400/50 text-yellow-400"
                        : "bg-white/5 border-white/10 text-white/60 hover:text-white hover:border-white/30"
                    )}
                  >
                    <Star size={20} className={favorites.includes(selectedGame?.id || "") ? "fill-yellow-400" : ""} />
                    {favorites.includes(selectedGame?.id || "") ? "FAVORITED" : "FAVORITE"}
                  </button>

                  {/* Bookmark Button */}
                  <button 
                    onClick={() => selectedGame && toggleBookmark(selectedGame.id)}
                    className={cn(
                      "flex items-center gap-2 px-8 py-4 rounded-2xl border transition-all font-bold text-sm tracking-widest",
                      bookmarks.includes(selectedGame?.id || "")
                        ? "bg-red-500/10 border-red-500/50 text-red-500"
                        : "bg-white/5 border-white/10 text-white/60 hover:text-white hover:border-white/30"
                    )}
                  >
                    <Heart size={20} className={bookmarks.includes(selectedGame?.id || "") ? "fill-red-500" : ""} />
                    {bookmarks.includes(selectedGame?.id || "") ? "BOOKMARKED" : "BOOKMARK"}
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => {
                      const iframe = document.querySelector('iframe');
                      if (iframe?.requestFullscreen) {
                        iframe.requestFullscreen();
                      } else if ((iframe as any)?.webkitRequestFullscreen) {
                        (iframe as any).webkitRequestFullscreen();
                      }
                    }}
                    className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-white text-black font-bold text-sm tracking-widest hover:scale-105 transition-transform active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                  >
                    <Maximize2 size={20} />
                    FULL SCREEN
                  </button>
                </div>
              </motion.div>

              {/* Info Section */}
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="w-full grid grid-cols-1 md:grid-cols-3 gap-8 mt-8 mb-20"
              >
                <div className="md:col-span-2 space-y-6">
                  <h3 className="text-3xl font-black tracking-tighter italic uppercase">About {selectedGame?.title}</h3>
                  <p className="text-white/40 leading-relaxed text-lg">
                    Experience the thrill of {selectedGame?.title} on WAVES. 
                    Our platform provides the best performance and cleanest interface for your gaming sessions.
                    Save it to your favorites or bookmarks to play again later. 
                    Don't forget to like if you enjoyed the game!
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {["Action", "Arcade", "Free", "Web"].map(tag => (
                      <span key={tag} className="px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-xs font-bold tracking-widest text-white/40 uppercase">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8 flex flex-col justify-center relative overflow-hidden group">
                  <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:scale-110 transition-transform duration-700">
                    <Gamepad2 size={160} />
                  </div>
                  <p className="text-xs text-white/20 uppercase font-black tracking-[0.2em] mb-4">Pro Tip</p>
                  <p className="text-white/60 italic text-lg relative z-10">
                    "Use Full Screen mode for the most immersive experience and better control precision."
                  </p>
                </div>
              </motion.div>
            </main>

            <footer className="p-12 text-center text-white/10 text-xs mt-auto border-t border-white/5">
              © 2026 WAVES • {selectedGame?.title} • ALL RIGHTS RESERVED
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface GameCardProps {
  game: Game;
  onClick: () => void;
  index?: number;
  key?: string | number;
}

function GameCard({ game, onClick, index = 0 }: GameCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.01, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -12, scale: 1.04 }}
      onClick={onClick}
      className="group cursor-pointer bg-white/5 border border-white/10 rounded-[1.5rem] overflow-hidden hover:border-white/30 transition-all hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
    >
      <div className="aspect-[3/4] relative overflow-hidden">
        <img
          src={game.icon}
          alt={game.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center scale-75 group-hover:scale-100 transition-all duration-500 shadow-[0_0_30px_rgba(255,255,255,0.3)]">
            <Play className="text-black fill-black ml-1" size={28} />
          </div>
        </div>
      </div>
      <div className="p-4 md:p-5">
        <h3 className="font-bold text-sm md:text-base truncate group-hover:text-white transition-colors tracking-tight">
          {game.title}
        </h3>
      </div>
    </motion.article>
  );
}
