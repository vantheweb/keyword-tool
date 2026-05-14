/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Youtube, 
  Search, 
  Trash2, 
  Key, 
  Eye, 
  EyeOff, 
  Copy, 
  Download, 
  ExternalLink, 
  Clock, 
  Calendar, 
  TrendingUp, 
  Layers, 
  Target, 
  Zap, 
  Library, 
  Info, 
  CheckCircle2, 
  Hash, 
  AlertCircle,
  AlertTriangle,
  FileText,
  History,
  X,
  Pin,
  Video,
  ChevronDown,
  MessageSquare,
  Globe,
  Star,
  ChevronUp,
  Check,
  Link,
  ChevronRight,
  RotateCcw,
  ImagePlay,
  Play,
  Cpu,
  Heart,
  MessageCircle,
  FileDown,
  LayoutGrid,
  Database,
  Tag,
  Sparkles,
  ListChecks,
  Palette,
  Type,
  FolderOpen,
  ThumbsUp,
  Activity,
  Wrench
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import toast, { Toaster } from 'react-hot-toast';

// --- Constants & Types ---

const DEFAULT_YT_API_KEY = "AIzaSyD1rczjsH5uMBNlWamMfKO8R8Mr9QEQNgQ";
const ADMIN_PASSCODE = "1234";

const COUNTRY_MAP: Record<string, { name: string; flag: string }> = {
  "VN": { name: "Việt Nam", flag: "🇻🇳" },
  "US": { name: "Hoa Kỳ", flag: "🇺🇸" },
  "GB": { name: "Vương quốc Anh", flag: "🇬🇧" },
  "JP": { name: "Nhật Bản", flag: "🇯🇵" },
  "KR": { name: "Hàn Quốc", flag: "🇰🇷" },
  "CH": { name: "Thụy Sĩ", flag: "🇨🇭" },
  "DE": { name: "Đức", flag: "🇩🇪" },
  "FR": { name: "Pháp", flag: "🇫🇷" },
  "CN": { name: "Trung Quốc", flag: "🇨🇳" },
  "IN": { name: "Ấn Độ", flag: "🇮🇳" },
  "RU": { name: "Nga", flag: "🇷🇺" },
  "CA": { name: "Canada", flag: "🇨🇦" },
  "AU": { name: "Úc", flag: "🇦🇺" },
  "BR": { name: "Brazil", flag: "🇧🇷" },
  "ID": { name: "Indonesia", flag: "🇮🇩" },
  "TH": { name: "Thái Lan", flag: "🇹🇭" },
  "PH": { name: "Philippines", flag: "🇵🇭" },
  "SG": { name: "Singapore", flag: "🇸🇬" },
  "MY": { name: "Malaysia", flag: "🇲🇾" },
  "IT": { name: "Ý", flag: "🇮🇹" },
  "ES": { name: "Tây Ban Nha", flag: "🇪🇸" },
  "NL": { name: "Hà Lan", flag: "🇳🇱" },
  "SE": { name: "Thụy Điển", flag: "🇸🇪" },
  "NO": { name: "Na Uy", flag: "🇳🇴" },
  "DK": { name: "Đan Mạch", flag: "🇩🇰" },
  "FI": { name: "Phần Lan", flag: "🇫🇮" },
  "TR": { name: "Thổ Nhĩ Kỳ", flag: "🇹🇷" },
  "SA": { name: "Ả Rập Xê Út", flag: "🇸🇦" },
  "AE": { name: "UAE", flag: "🇦🇪" },
  "MX": { name: "Mexico", flag: "🇲🇽" },
};

const CATEGORY_MAP: Record<string, { en: string; vi: string; desc: string }> = {
  "1": { en: "Film & Animation", vi: "Phim & Hoạt hình", desc: "Nội dung liên quan đến điện ảnh, hoạt hình và các kỹ xảo hình ảnh." },
  "2": { en: "Autos & Vehicles", vi: "Xe cộ", desc: "Đánh giá, sửa chữa, trải nghiệm các loại phương tiện giao thông." },
  "10": { en: "Music", vi: "Âm nhạc", desc: "Video ca nhạc, nghệ sĩ, nhạc cụ và các màn trình diễn." },
  "15": { en: "Pets & Animals", vi: "Thú cưng & Động vật", desc: "Khoảnh khắc đáng yêu, cách chăm sóc thú cưng và thế giới hoang dã." },
  "17": { en: "Sports", vi: "Thể thao", desc: "Tin tức, highlight, hướng dẫn tập luyện và thi đấu thể thao." },
  "18": { en: "Short Movies", vi: "Phim ngắn", desc: "Các dự án phim có thời lượng ngắn, phim nghệ thuật." },
  "19": { en: "Travel & Events", vi: "Du lịch & Sự kiện", desc: "Khám phá địa danh, lễ hội và các sự kiện thực tế." },
  "20": { en: "Gaming", vi: "Trò chơi", desc: "Stream game, hướng dẫn chơi, đánh giá game và esports." },
  "21": { en: "Videoblogging", vi: "Vlog cá nhân", desc: "Chia sẻ cuộc sống, quan điểm và trải nghiệm cá nhân." },
  "22": { en: "People & Blogs", vi: "Con người & Blog", desc: "Nội dung về phong cách sống, nhân vật và tương tác cộng đồng." },
  "23": { en: "Comedy", vi: "Hài kịch", desc: "Tiểu phẩm hài, parody, meme và nội dung giải trí gây cười." },
  "24": { en: "Entertainment", vi: "Giải trí", desc: "Chương trình truyền hình, show thực tế, nội dung giải trí đa dạng." },
  "25": { en: "News & Politics", vi: "Tin tức & Chính trị", desc: "Cập nhật tin thời sự, phân tích xã hội và chính trị toàn cầu." },
  "26": { en: "Howto & Style", vi: "Hướng dẫn & Phong cách", desc: "Dạy làm đẹp, nấu ăn, DIY và định hình phong cách sống." },
  "27": { en: "Education", vi: "Giáo dục", desc: "Kiến thức chuyên môn, bài giảng, mẹo học tập và kỹ năng sống." },
  "28": { en: "Science & Technology", vi: "Khoa học & Công nghệ", desc: "Đánh giá sản phẩm công nghệ, phát minh và kiến thức khoa học." },
  "29": { en: "Nonprofits & Activism", vi: "Tổ chức phi lợi nhuận & Hoạt động xã hội", desc: "Chiến dịch vì cộng đồng, từ thiện và các vấn đề xã hội." },
};

const getRPMByCategoryId = (categoryId: string): { min: number, max: number } => {
  const rpmMap: Record<string, { min: number, max: number }> = {
    "1": { min: 0.5, max: 2.5 },   // Film & Animation
    "2": { min: 1.0, max: 4.0 },   // Autos & Vehicles
    "10": { min: 0.2, max: 1.5 },  // Music
    "15": { min: 0.5, max: 2.0 },  // Pets & Animals
    "17": { min: 0.8, max: 3.5 },  // Sports
    "19": { min: 1.0, max: 4.5 },  // Travel & Events
    "20": { min: 0.3, max: 2.0 },  // Gaming
    "22": { min: 0.5, max: 2.5 },  // People & Blogs
    "23": { min: 0.5, max: 2.5 },  // Comedy
    "24": { min: 0.3, max: 2.0 },  // Entertainment
    "25": { min: 0.8, max: 3.0 },  // News & Politics
    "26": { min: 1.2, max: 5.0 },  // Howto & Style
    "27": { min: 1.5, max: 6.0 },  // Education
    "28": { min: 2.0, max: 10.0 }, // Science & Technology
    "29": { min: 0.5, max: 2.0 },  // Nonprofits & Activism
  };
  return rpmMap[categoryId] || { min: 0.5, max: 3.0 };
};

const removeVietnameseTones = (str: string): string => {
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
  str = str.replace(/đ/g, "d");
  str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, "A");
  str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, "E");
  str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, "I");
  str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, "O");
  str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, "U");
  str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, "Y");
  str = str.replace(/Đ/g, "D");
  // Some system can't load combined unicode
  str = str.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, ""); // Â, Ê, Ă, Ơ, Ư
  str = str.replace(/\u02C6|\u0306|\u031B/g, ""); // Â, Ê, Ă, Ơ, Ư
  // Remove special characters
  str = str.replace(/[^0-9a-z\s\[\]]/gi, '');
  // Remove extra spaces
  str = str.replace(/\s+/g, ' ');
  str = str.trim();
  return str;
};

const renderTextWithLinks = (text: string) => {
  if (!text) return null;
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);
  return parts.map((part, index) => {
    if (part.match(urlRegex)) {
      return (
        <a 
          key={index} 
          href={part} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-blue-600 hover:underline break-all transition-colors"
        >
          {part}
        </a>
      );
    }
    return part;
  });
};

interface VideoData {
  id: string;
  title: string;
  channelTitle: string;
  channelId: string;
  channelCustomUrl?: string;
  publishedAt: string;
  description: string;
  tags: string[];
  categoryId: string;
  categoryName: string;
  categoryVi: string;
  thumbnails: {
    maxres?: { url: string };
    high?: { url: string };
    medium?: { url: string };
    default?: { url: string };
  };
  statistics: {
    viewCount: string;
    likeCount: string;
    commentCount: string;
  };
  duration: string;
  normalizedUrl: string;
  checkedAt: string;
  channelCountry?: string;
  comments?: {
    textDisplay: string;
    authorDisplayName: string;
    authorChannelId: string;
    likeCount: number;
    publishedAt: string;
  }[];
  aiAnalysis?: AIAnalysis;
  seoSuggestions?: SEOSuggestions;
}

interface ChannelData {
  id: string;
  title: string;
  description: string;
  customUrl?: string;
  publishedAt: string;
  thumbnails: {
    high?: { url: string };
    default?: { url: string };
  };
  statistics: {
    viewCount: string;
    subscriberCount: string;
    videoCount: string;
    hiddenSubscriberCount: boolean;
  };
  brandingSettings?: {
    channel?: {
      country?: string;
      keywords?: string;
      unsubscribedTrailer?: string;
      trackingAnalyticsAccountId?: string;
    };
    image?: {
      bannerExternalUrl?: string;
    };
  };
  status?: {
    isLinked: boolean;
    privacyStatus: string;
    longUploadsStatus: string;
  };
  topicDetails?: {
    topicCategories: string[];
  };
  latestVideo?: {
    id: string;
    licensedContent: boolean;
    viewCount: string;
    categoryId?: string;
  };
  popularVideos?: {
    id: string;
    title: string;
    thumbnail: string;
    viewCount: string;
    publishedAt: string;
    tags?: string[];
  }[];
  checkedAt: string;
  aiAnalysis?: ChannelAIAnalysis;
}

interface ChannelAIAnalysis {
  overview: {
    niche: string;
    mainContent: string;
    targetAudience: string;
    strengths: string;
    weaknesses: string;
    channelFormat: string;
  };
  branding: {
    logoFeedback: string;
    bannerFeedback: string;
  };
  descriptionFeedback: {
    strengths: string;
    weaknesses: string;
    rewritten: string;
  };
  thumbnailFeedback: {
    analysis: string;
    advice: string;
  };
  titleFeedback: {
    analysis: string;
    formulas: string[];
    samples: string[];
  };
  nicheAnalysis: {
    currentNiche: string;
    subNiche: string;
    competition: string;
    growthPotential: string;
    advice: string;
  };
  performance: {
    analysis: string;
  };
  monetization: {
    probability: string;
    estimatedRPM: string;
    analysis: string;
    isPotentiallyMonetized: boolean;
  };
  aiContentPolicy?: {
    isDetected: boolean;
    analysis: string;
    solutions: string[];
  };
  monetizationConfidence?: string;
  seo?: {
    descriptionAnalysis: string;
    tagFocusAdvice: string;
    keywordOptimization: string;
  };
  improvement: {
    urgent: string;
    optimizeLater: string;
    strategy30Days: string[];
    nextIdeas: string[];
  };
  conclusion: {
    potential: string;
    focusPoint: string;
    verdict: string;
  };
  topTags?: { name: string, count: number }[];
  topKeywords?: { name: string, count: number }[];
  isConfirmedMonetized?: boolean;
}

interface AIAnalysis {
  isAiGenerated?: {
    isAi: boolean;
    confidence: number;
    reasoning: string;
    warning?: string;
    advice?: string[];
  };
  contentOverview?: {
    focus: string;
    value: string;
    type: string;
    clarity: string;
    alignment: string;
    detailedAnalysis: string;
  };
  topicAnalysis?: {
    summary: string;
    strengths: string;
    weaknesses: string;
    suggestions: string;
  };
  contentAnalysisList?: string[];
  styleAnalysisList?: string[];
  strengthsWeaknesses?: {
    strengths: { point: string; impact: string }[];
    weaknesses: { point: string; fix: string }[];
  };
  conclusionSummary?: {
    currentStatus: string;
    biggestWeakness: string;
    top3Fixes: string[];
    finalVerdict: string;
  };
  thumbnailAnalysis: {
    comment: string;
    strengths: string;
    weaknesses: string;
    suggestions: string;
  };
  titleAnalysis: {
    comment: string;
    strengths: string;
    weaknesses: string;
    suggestions: string[];
  };
  descriptionAnalysis: {
    comment: string;
    strengths: string;
    weaknesses: string;
    suggestions: string;
  };
  tagsHashtagsAnalysis: {
    comment: string;
    strengths: string;
    weaknesses: string;
    suggestions: string;
    currentTagsGood?: string[];
    tagsToRemove?: string[];
    tagsToAdd?: string[];
  };
  pinnedCommentAnalysis?: {
    hasPinnedComment: boolean;
    feedback: string;
    suggestion?: string;
  };
}

interface SEOSuggestions {
  titles: string[];
  tags: string[];
  hashtags: string[];
  description: string;
  primaryKeyword: string;
  titleLengthRating?: string;
  titleFeedback?: string;
  descFeedback?: string;
}

// --- Utils ---

const extractVideoId = (url: string | unknown): string | null => {
  if (typeof url !== 'string') return null;
  const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
  const match = url.match(regExp);
  if (match && match[7].length === 11) return match[7];
  
  const shortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
  if (shortsMatch) return shortsMatch[1];
  
  return null;
};

const extractChannelInfo = (url: string | unknown): { type: 'id' | 'handle' | 'username', value: string } | null => {
  if (typeof url !== 'string') return null;
  // Handle @handle
  const handleMatch = url.match(/youtube\.com\/@([a-zA-Z0-9._-]+)/);
  if (handleMatch) return { type: 'handle', value: handleMatch[1] };

  // Handle channel ID
  const idMatch = url.match(/youtube\.com\/channel\/(UC[a-zA-Z0-9_-]{22})/);
  if (idMatch) return { type: 'id', value: idMatch[1] };

  // Handle /c/ username or /user/ username
  const cUserMatch = url.match(/youtube\.com\/c\/([a-zA-Z0-9_-]+)/);
  if (cUserMatch) return { type: 'username', value: cUserMatch[1] };
  
  const userMatch = url.match(/youtube\.com\/user\/([a-zA-Z0-9_-]+)/);
  if (userMatch) return { type: 'username', value: userMatch[1] };

  // Handle direct vanity URLs (e.g., youtube.com/vantheweb)
  const vanityMatch = url.match(/youtube\.com\/([a-zA-Z0-9_-]+)/);
  if (vanityMatch && !['channel', 'c', 'user', 'watch', 'shorts', 'playlist'].includes(vanityMatch[1])) {
    return { type: 'handle', value: vanityMatch[1] };
  }

  // If it's just the handle or ID part
  if (url.startsWith('@')) return { type: 'handle', value: url.substring(1) };
  if (url.startsWith('UC') && url.length === 24) return { type: 'id', value: url };

  // Generic fallback: check if it's potentially a handle or username if it doesn't match above
  if (url && !url.includes('/') && url.length > 0) {
    return { type: 'handle', value: url.startsWith('@') ? url.substring(1) : url };
  }

  return null;
};

const formatDuration = (pt: string): string => {
  if (!pt) return "Không có dữ liệu";
  const regex = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/;
  const matches = pt.match(regex);
  if (!matches) return pt;
  const h = matches[1] ? `${matches[1]}h` : "";
  const m = matches[2] ? `${matches[2]}m` : "";
  const s = matches[3] ? `${matches[3]}s` : "";
  return (h + m + s) || "0s";
};

const getTimeZoneByCountry = (countryCode?: string): string => {
  if (!countryCode || countryCode.toUpperCase() === 'VN' || countryCode === 'Vietnam') {
    return 'Asia/Ho_Chi_Minh';
  }
  return 'UTC';
};

const formatDate = (dateStr: string, timeZone: string = 'Asia/Ho_Chi_Minh'): string => {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    const tz = timeZone === 'UTC' ? 'UTC' : 'Asia/Ho_Chi_Minh';
    const time = d.toLocaleTimeString('vi-VN', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit', 
      hour12: false, 
      timeZone: tz 
    });
    const weekday = d.toLocaleDateString('vi-VN', { weekday: 'long', timeZone: tz });
    const capitalizedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
    const date = d.toLocaleDateString('vi-VN', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric', 
      timeZone: tz 
    });
    const tzLabel = tz === 'UTC' ? ' (UTC)' : ' (GMT+7)';
    return `${capitalizedWeekday}, lúc ${time} ngày ${date}${tzLabel}`;
  } catch (e) {
    return dateStr;
  }
};

const downloadImage = async (url: string, filename: string) => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error("Download error:", error);
    // Fallback: open in new tab if blob fetch fails
    window.open(url, '_blank');
  }
};

const formatNumber = (num: string): string => {
  if (!num) return "0";
  return parseInt(num).toLocaleString('vi-VN');
};

interface LibraryItemVideo extends VideoData {
  type: 'video';
}

interface LibraryItemChannel extends ChannelData {
  type: 'channel';
}

type LibraryItem = LibraryItemVideo | LibraryItemChannel;

const Card = ({ children, className = "", id }: { children: React.ReactNode, className?: string, id?: string }) => (
  <div id={id} className={`bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden ${className}`}>
    {children}
  </div>
);

const SectionTitle = ({ children, icon: Icon, action }: { children: React.ReactNode, icon: any, action?: React.ReactNode }) => (
  <div className="flex items-center gap-3 mb-6">
    <div className="p-2 bg-sky-50 text-sky-600 rounded-lg">
      <Icon size={24} />
    </div>
    <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight flex-1">{children}</h3>
    {action && <div>{action}</div>}
  </div>
);

const DataItem = ({ label, value, icon: Icon, fullWidth = false }: { label: string, value: string | React.ReactNode, icon?: any, fullWidth?: boolean }) => (
  <div className={`flex flex-col gap-2 p-4 bg-white border border-slate-200 rounded-xl hover:shadow-md transition-all ${fullWidth ? 'col-span-full' : ''}`}>
    <div className="flex items-center gap-2">
      {Icon && <Icon size={14} className="text-slate-400" />}
      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">{label}</span>
    </div>
    <div className="text-sm font-semibold text-slate-800 break-words leading-snug pl-0 mt-0.5">
      {typeof value === 'string' ? renderTextWithLinks(value) : (value || "Không có dữ liệu")}
    </div>
  </div>
);

const AssessmentCard = ({ title, icon: Icon, data, children }: { title: string, icon?: React.ElementType, data?: { comment?: string, summary?: string, strengths?: string, weaknesses?: string, suggestions?: string | string[] }, children?: React.ReactNode }) => {
  const commentText = data?.comment || data?.summary || "Đang phân tích...";
  const suggestions = data?.suggestions;
  
  return (
    <Card className="p-6 border-l-4 border-l-sky-500 bg-white shadow-sm relative group overflow-hidden h-full flex flex-col">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
         {Icon ? <Icon size={80} /> : <Sparkles size={80} />}
      </div>
      <div className="relative z-10 space-y-4 flex-1 flex flex-col">
        <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
          {Icon && <Icon size={16} className="text-sky-600" />} {title}
        </h4>
        {children}
        <p className="text-[13px] text-slate-800 font-medium leading-relaxed italic border-l-2 border-sky-100 pl-3 py-1">
           {commentText}
        </p>
        
        <div className="space-y-4 pt-2 flex-1">
          {data?.strengths && (
            <div className="space-y-1">
              <p className="text-[10px] font-black text-green-600 uppercase tracking-[0.2em] mb-1">Điểm mạnh:</p>
              <p className="text-[13px] font-semibold text-slate-900 leading-relaxed">{data.strengths}</p>
            </div>
          )}
          
          {data?.weaknesses && (
            <div className="space-y-1">
              <p className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em] mb-1">Cần cải thiện:</p>
              <p className="text-[13px] font-semibold text-slate-900 leading-relaxed">{data.weaknesses}</p>
            </div>
          )}

          {suggestions && (
            <div className="space-y-1 mt-auto">
              <p className="text-[10px] font-black text-sky-600 uppercase tracking-[0.2em] mb-1">GỢI Ý:</p>
              {Array.isArray(suggestions) ? (
                <ul className="space-y-1">
                  {suggestions.map((s, i) => (
                    <li key={i} className="text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 italic">
                      "{s}"
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 italic">
                  "{suggestions}"
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

const GrowthCard = ({ title, content, icon: Icon, color }: { title: string, content: string | undefined, icon: any, color: 'indigo' | 'blue' | 'green' | 'amber' }) => {
  const colors = {
    indigo: 'bg-sky-50 text-sky-600 border-sky-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    green: 'bg-green-50 text-green-600 border-green-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100'
  };

  return (
    <div className={`p-6 rounded-3xl border ${colors[color]} shadow-sm hover:shadow-md transition-shadow h-full flex flex-col`}>
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2 rounded-xl ${colors[color]} border shadow-xs`}>
          <Icon size={18} />
        </div>
        <h5 className="text-sm font-black uppercase tracking-tight">{title}</h5>
      </div>
      <p className="text-[14px] text-slate-700 font-medium leading-relaxed italic">
        {renderTextWithLinks(content || "") || "Đang tổng hợp dữ liệu..."}
      </p>
    </div>
  );
};

// --- Main App Component ---

const CopyButton = ({ text, className = "", iconSize = 14, children, showText = false }: { text: string, className?: string, iconSize?: number, children?: React.ReactNode, showText?: boolean }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (copied) return;
    if (text) navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button onClick={handleCopy} className={className} title="Sao chép">
      {copied ? <CheckCircle2 size={iconSize} className="text-green-500" /> : <Copy size={iconSize} />}
      {showText && <span>{copied ? " ĐÃ COPY" : " COPY"}</span>}
      {children && <span className="ml-1">{children}</span>}
    </button>
  );
};

const renderFormattedText = (text: string) => {
  if (!text) return text;
  if (!text.includes('**')) return text;
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="text-slate-900">{part.slice(2, -2)}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
};

const renderAnalysisItem = (item: string, i: number, colorClass: string) => {
  const isNested = item.trim().startsWith('-');
  const text = item.replace(/^- /, '').trim();
  return (
    <li key={i} className={`flex gap-3 group ${isNested ? 'ml-6' : ''}`}>
      <div className={`shrink-0 w-1.5 h-1.5 rounded-full ${colorClass} mt-2 group-hover:scale-150 transition-transform ${isNested ? 'bg-opacity-50' : ''}`} />
      <p className="text-sm text-slate-700 font-medium leading-relaxed">
        {renderFormattedText(text)}
      </p>
    </li>
  );
};

export default function App() {
  const [url, setUrl] = useState('');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('yt_api_key') || DEFAULT_YT_API_KEY);
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [videoData, setVideoData] = useState<VideoData | null>(null);
  const [channelData, setChannelData] = useState<ChannelData | null>(null);
  const [channelUrl, setChannelUrl] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);
  
  // Admin State
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [showPasscodeError, setShowPasscodeError] = useState(false);

  const handleReset = () => {
    setUrl('');
    setChannelUrl('');
    setVideoData(null);
    setChannelData(null);
    setError(null);
    setLoading(false);
    setActiveTab('checker');
    setSearchQuery('');
  };

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [library, setLibrary] = useState<LibraryItem[]>(() => {
    const saved = localStorage.getItem('yt_library_v2');
    if (saved) return JSON.parse(saved);
    
    // Migration
    const oldSaved = localStorage.getItem('yt_library');
    if (oldSaved) {
      try {
        const oldData = JSON.parse(oldSaved);
        return oldData.map((item: any) => ({
          ...item,
          type: 'video',
          checkedAt: item.checkedAt || new Date().toISOString(),
          tags: item.tags || []
        }));
      } catch (e) { return []; }
    }
    return [];
  });
  const [activeTab, setActiveTab] = useState<'checker' | 'monetization'>('checker');
  const [searchQuery, setSearchQuery] = useState('');
  const [showGuide, setShowGuide] = useState(true);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showApiKeySettings, setShowApiKeySettings] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedChannelLink, setCopiedChannelLink] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (loading) {
      setLoadingProgress(0);
      interval = setInterval(() => {
        setLoadingProgress((prev) => {
          if (prev < 40) return prev + Math.floor(Math.random() * 5) + 3;
          if (prev < 75) return prev + Math.floor(Math.random() * 3) + 2;
          if (prev < 95) return prev + Math.floor(Math.random() * 2) + 1;
          if (prev < 98) return prev + 1;
          return prev;
        });
      }, 500);
    } else {
      setLoadingProgress(100);
    }
    return () => clearInterval(interval);
  }, [loading]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Auto-save library & api key
  useEffect(() => {
    localStorage.setItem('yt_library_v2', JSON.stringify(library));
  }, [library]);

  useEffect(() => {
    localStorage.setItem('yt_api_key', apiKey);
  }, [apiKey]);

  const analyzeWithAI = async (data: any): Promise<{ ai: AIAnalysis, seo: SEOSuggestions }> => {
    try {
      let inlineData = null;
      const thumbUrl = data.thumbnails?.maxres?.url || data.thumbnails?.high?.url || data.thumbnails?.medium?.url || data.thumbnails?.default?.url;
      if (thumbUrl) {
        try {
          const res = await fetch(thumbUrl);
          if (res.ok) {
            const blob = await res.blob();
            const reader = new FileReader();
            const base64data = await new Promise<string>((resolve) => {
              reader.onloadend = () => resolve(reader.result as string);
              reader.readAsDataURL(blob);
            });
            const base64String = base64data.split(',')[1];
            inlineData = {
              data: base64String,
              mimeType: blob.type
            };
          }
        } catch (e) {
          console.warn("Could not fetch thumbnail for AI analysis", e);
        }
      }

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const prompt = `Bạn là một CHUYÊN GIA AUDIT YOUTUBE. Hãy phân tích video này thật sâu và thẳng thắn. Trả về JSON tiếng Việt. Dùng từ ngữ phản hồi, góp ý nhẹ nhàng mang tính xây dựng cao (Dùng các từ như "Hạn chế", "Còn thiếu sót", "Điểm cần cải thiện", "Điểm yếu" thay vì dùng các từ nặng nề như "Lỗi", "Tệ", 100% không được dùng từ "lỗi").
      HÃY ĐẢM BẢO TRẢ VỀ ĐẦY ĐỦ CÁC TRƯỜNG: topicAnalysis, contentAnalysisList (8 ý), styleAnalysisList (8 ý), thumbnailAnalysis, titleAnalysis, descriptionAnalysis, tagsHashtagsAnalysis, pinnedCommentAnalysis, strengthsWeaknesses (mảng strengths và weaknesses), conclusionSummary (finalVerdict, currentStatus, biggestWeakness, top3Fixes).
      
      DỮ LIỆU THỰC TẾ TỪ YOUTUBE API (Hãy bám sát 100% dữ liệu này):
      - Tiêu đề: ${data.title}
      - Kênh: ${data.channelTitle} (ID: ${data.channelId})
      - Lượt xem: ${data.statistics?.viewCount}, Lượt Like: ${data.statistics?.likeCount}, Lượt bình luận: ${data.statistics?.commentCount}
      - Mô tả (toàn bộ nội dung): ${data.description.substring(0, 3000)}
      - Dàn Tags (từ khoá) Video: ${JSON.stringify(data.tags)}
      - 5 Bình luận hàng đầu: ${JSON.stringify(data.comments?.slice(0, 5))}
      
      QUAN TRỌNG: Dữ liệu ở trên là DỮ LIỆU THẬT (real data) từ YouTube API.
      - Bạn PHẢI đọc chính xác nội dung Mô tả và Dàn Tags để đánh giá phần "tagsHashtagsAnalysis". Nếu mảng Dàn Tags có dữ liệu, KHÔNG được báo là "Thiếu tags" hay "Không có thông tin", mà hãy phân tích các tag đó liên quan tới nội dung ra sao. Nếu mô tả có nội dung thật, hãy phân tích độ chuẩn xác của nó.
      - Bạn PHẢI đọc chính xác phần bình luận để đánh giá "pinnedCommentAnalysis". Nếu kênh tự bình luận ghim hoặc call-to-action, trả về hasPinnedComment: true. Feedback cụ thể theo nội dung bình luận.
      - PHẦN "isAiGenerated": Hãy phân tích thật cẩn thận và thấu đáo bằng cách đọc từng chữ trong Tiêu đề, Mô tả và Dàn tags. Đặc biệt LƯU Ý các kênh nội dung trẻ em, hoạt hình 3D, thế giới động vật (VD: Happy Heart Monkeys, khỉ con đáng yêu, vườn hoa...). Nếu các video có từ khóa lặp lại quá nhiều một cách công nghiệp (VD: "cute monkey", "melt your heart", "magic seed"), dàn tags rập khuôn, mô tả mang tính chất thao túng cảm xúc ("we were so lucky to capture...") nhưng lại giống kịch bản văn bản hàng loạt thay vì người thật viết, hoặc kênh không có danh tính người tạo thật sự, bạn hãy mạnh dạn đưa ra "isAi": true (Nội dung sản xuất công nghiệp / có sự can thiệp lớn của AI). Lập luận phải thật sắc bén để chỉ ra vì sao đây là kịch bản/nội dung công nghiệp.
      - CÁC LIST PHÂN TÍCH (contentAnalysisList, styleAnalysisList): Hãy phân tích thật chi tiết, có cấu trúc lặp lại hoặc phân cấp rõ ràng (Ví dụ: "**Mục đích:** ...", "**Các bước thực hiện chính:**", "- **Lên ý tưởng:** ..."). TUYỆT ĐỐI KHÔNG kèm mốc thời gian (timeline). Mô tả thật sâu và đúng trọng tâm. Dùng markdown \`**text**\` để in đậm các tiểu mục.
      - SỰ NHẤT QUÁN: Phần "conclusionSummary.biggestWeakness" và "conclusionSummary.finalVerdict" PHẢI NHẤT QUÁN với "isAiGenerated". Nếu video được chẩn đoán "isAi": false, TUYỆT ĐỐI KHÔNG CẢNH BÁO "lạm dụng AI" ở phần "biggestWeakness". Lúc đó phải tìm ra những điểm yểu sâu sắc khác về mặt nội dung, tiêu đề, thumbnail, hoặc thiếu tương tác.

      JSON FORMAT (Strict):
      {
        "ai": {
          "isAiGenerated": { "isAi": false, "confidence": 0.9, "reasoning": "..." },
          "topicAnalysis": { "summary": "...", "strengths": "...", "weaknesses": "...", "suggestions": "..." },
          "contentAnalysisList": ["**Mục đích:** ...", "**Các bước thực hiện:**", "- **Chi tiết 1:** ...", "- **Chi tiết 2:** ..."],
          "styleAnalysisList": ["**Phong cách hình ảnh:** ...", "**Cách truyền đạt:** ..."],
          "thumbnailAnalysis": { "comment": "...", "strengths": "...", "weaknesses": "...", "suggestions": "..." },
          "titleAnalysis": { "comment": "...", "strengths": "...", "weaknesses": "...", "suggestions": ["..."] },
          "descriptionAnalysis": { "comment": "...", "strengths": "...", "weaknesses": "...", "suggestions": "..." },
          "tagsHashtagsAnalysis": { "comment": "...", "strengths": "...", "weaknesses": "...", "suggestions": "..." },
          "pinnedCommentAnalysis": { "hasPinnedComment": false, "feedback": "...", "suggestion": "..." },
          "strengthsWeaknesses": {
            "strengths": [{ "point": "...", "impact": "..." }],
            "weaknesses": [{ "point": "...", "fix": "..." }]
          },
          "conclusionSummary": {
            "finalVerdict": "...",
            "currentStatus": "...",
            "biggestWeakness": "...",
            "top3Fixes": ["...", "...", "..."]
          }
        },
        "seo": { "titles": [], "tags": [], "hashtags": [], "description": "", "primaryKeyword": "" }
      }`;

      const userParts: any[] = [{ text: prompt }];
      if (inlineData) {
        userParts.push({ inlineData });
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: [{ role: "user", parts: userParts }],
      });

      const responseText = response.text || '';
      const cleanJson = responseText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      
      // Ensure structure exists
      if (!parsed.ai.conclusionSummary) {
        parsed.ai.conclusionSummary = { currentStatus: "Cần cải thiện", biggestWeakness: "Chưa rõ ràng", top3Fixes: ["Tối ưu tiêu đề", "Thêm CTA", "Sửa Thumbnail"], finalVerdict: "Nội dung tiềm năng nhưng cần chau chuốt." };
      }
      if (!parsed.ai.strengthsWeaknesses) {
        parsed.ai.strengthsWeaknesses = { strengths: [{point: "Chủ đề ngách tốt", impact: "Tăng CTR"}], weaknesses: [{point: "Mô tả sơ sài", fix: "Bổ sung từ khóa"}] };
      }
      
      return parsed;
    } catch (e) {
      console.error("AI Analysis Error:", e);
      // Fallback
      return {
        ai: {
          contentOverview: { focus: "Thiếu sót phân tích", value: "-", type: "-", clarity: "-", alignment: "-", detailedAnalysis: "Không thể thực hiện phân tích ngay lúc này." },
          thumbnailAnalysis: { strengths: "-", weaknesses: "-", suggestions: "-", comment: "-" },
          titleAnalysis: { strengths: "-", weaknesses: "-", suggestions: [], comment: "-" },
          descriptionAnalysis: { strengths: "-", weaknesses: "-", suggestions: "-", comment: "-" },
          tagsHashtagsAnalysis: { strengths: "-", weaknesses: "-", suggestions: "-", comment: "-" },
          topicAnalysis: { summary: "-", strengths: "-", weaknesses: "-", suggestions: "-" },
          contentAnalysisList: [],
          styleAnalysisList: [],
          strengthsWeaknesses: { strengths: [], weaknesses: [] },
          conclusionSummary: { currentStatus: "-", biggestWeakness: "-", top3Fixes: [], finalVerdict: "-" }
        },
        seo: { titles: [], tags: [], hashtags: [], description: "", primaryKeyword: "" }
      };
    }
  };

  const analyzeChannelWithAI = async (data: ChannelData): Promise<ChannelAIAnalysis> => {
    try {
      // BƯỚC MỚI: Kiểm tra kiếm tiền thật từ server (Dữ liệu trang YouTube)
      let realMonetization = false;
      try {
        const handle = data.customUrl || "";
        const checkUrl = handle.startsWith("@") 
          ? `https://www.youtube.com/${handle}` 
          : `https://www.youtube.com/channel/${data.id}`;
        
        const res = await fetch(`/api/check-monetization?url=${encodeURIComponent(checkUrl)}`);
        const monetData = await res.json();
        realMonetization = monetData.isMonetized;
      } catch (e) {
        console.error("Real check failed:", e);
      }

      let inlineData = null;
      const thumbUrl = data.thumbnails?.high?.url || data.thumbnails?.default?.url;
      if (thumbUrl) {
        try {
          const res = await fetch(thumbUrl);
          if (res.ok) {
            const blob = await res.blob();
            const reader = new FileReader();
            const base64data = await new Promise<string>((resolve) => {
              reader.onloadend = () => resolve(reader.result as string);
              reader.readAsDataURL(blob);
            });
            const base64String = base64data.split(',')[1];
            inlineData = {
              data: base64String,
              mimeType: blob.type
            };
          }
        } catch (e) {
          console.warn("Could not fetch avatar for AI analysis", e);
        }
      }

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      
      // --- BƯỚC PHÂN TÍCH THẺ & TỪ KHÓA (Logic Thực Tế) ---
      const stopWords = new Set(['và', 'của', 'là', 'cho', 'với', 'the', 'with', 'build', 'video', 'channel', 'in', 'on', 'at', 'an', 'a', 'to', 'for', 'of', 'and', 'is', 'are', 'tại', 'về', 'một', 'những', 'các', 'này', 'đó', 'this', 'that', 'these', 'those']);
      
      const channelKeywords = data.brandingSettings?.channel?.keywords 
        ? data.brandingSettings.channel.keywords.split('"').filter(k => k.trim()).flatMap(k => k.split(' '))
        : [];
      
      const tagFreq: Record<string, number> = {};
      const kwFreq: Record<string, number> = {};
      
      // 1. Xử lý Tags (Tần suất thật từ 15 video)
      data.popularVideos?.forEach(v => {
        v.tags?.forEach(tag => {
          const t = tag.toLowerCase().trim();
          if (t) tagFreq[t] = (tagFreq[t] || 0) + 1;
        });
      });
      
      const finalTopTags = Object.entries(tagFreq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15)
        .map(([name, count]) => ({ name, count }));
        
      // 2. Xử lý Từ khóa (Title + Tag + Channel Keywords với trọng số)
      const processWords = (text: string, weight: number = 1) => {
        const words = text.toLowerCase()
          .replace(/[^\w\sàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/g, ' ')
          .split(/\s+/)
          .filter(mw => mw.length > 2 && !stopWords.has(mw));
          
        words.forEach(w => {
          kwFreq[w] = (kwFreq[w] || 0) + weight;
        });
      };
      
      // Trọng số x5 cho keywords định hướng của kênh
      channelKeywords.forEach(kw => processWords(kw, 5));
      
      data.popularVideos?.forEach(v => {
        processWords(v.title, 1);
        v.tags?.forEach(tag => processWords(tag, 1));
      });
      
      const finalTopKeywords = Object.entries(kwFreq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([name, count]) => ({ name, count }));

      // --- KẾT THÚC PHÂN TÍCH ---

      const recentVideosList = data.popularVideos?.map((v, i) => 
        `${i+1}. Tiêu đề: ${v.title} | Lượt xem: ${v.viewCount}`
      ).join('\n') || 'Không có dữ liệu video gần đây';

      const prompt = `Bạn là CHUYÊN GIA KHÁM KÊNH YOUTUBE. Hãy phân tích kênh sau một cách nghiêm túc, chi tiết, dựa trên số liệu thực tế. TUYỆT ĐỐI KHÔNG ĐOÁN MÒ.

      DỮ LIỆU KÊNH (Dữ liệu thật):
      - Tên kênh: ${data.title}
      - Link: https://youtube.com/${data.customUrl}
      - Số Sub: ${data.statistics.subscriberCount}
      - Tổng view: ${data.statistics.viewCount}
      - Quốc gia: ${data.brandingSettings?.channel?.country || 'Không rõ'}
      - Các Topic lấy từ API: ${data.topicDetails?.topicCategories?.join(', ') || 'N/A'}
      - Các thẻ (Tags) hàng đầu: ${finalTopTags.map(t => t.name).join(', ')}
      - Từ khóa chủ đạo: ${finalTopKeywords.map(k => k.name).join(', ')}
      - Mô tả kênh đầy đủ: "${data.description || 'Trống'}"
      
      DANH SÁCH VIDEO GẦN ĐÂY:
      ${recentVideosList}
      
      QUY TẮC PHÂN TÍCH NGUỒN GỐC NỘI DUNG:
      - CHỈ xác định là Tự động (isDetected: true) nếu dữ liệu (titles/tags/stats) cho thấy đây là kênh tổng hợp máy móc, video tĩnh, hoặc nội dung vô hồn hàng loạt.
      - Nếu kênh có nội dung về: Review, Đánh giá sản phẩm, Vlog, Trải nghiệm, Trên tay, Tin tức có biên tập -> Đây là nội dung GIÁ TRỊ THẬT, hãy đặt isDetected: false.
      - Đặc biệt: Các kênh Review công nghệ (như MC Studio) là tâm huyết của người làm, KHÔNG được liệt vào nội dung tự động máy móc.
      - Nêu giải pháp tránh "nội dung không trung thực" CHỈ KHI thực sự dùng công cụ hỗ trợ để tạo hình ảnh/giọng nói giả mạo.

      TRẢ VỀ CHÍNH XÁC JSON NÀY (Không có chú thích):
      {
        "overview": {
          "niche": "Ngách chính",
          "mainContent": "Phân tích nội dung cốt lõi",
          "targetAudience": "Người xem mục tiêu",
          "strengths": "Điểm mạnh",
          "weaknesses": "Điểm yếu",
          "channelFormat": "Kênh tin tức/giáo dục/giải trí/vlog..."
        },
        "aiContentPolicy": {
          "isDetected": true_or_false,
          "analysis": "Nhận định kênh có dùng công cụ hỗ trợ tự động không? Dùng ở mức độ nào? Có rủi ro vi phạm chính sách 'Nội dung không trung thực' không?",
          "solutions": ["Giải pháp 1 để an toàn tuyệt đối", "Giải pháp 2 để tăng tính độc bản nội dung", "Cách dán nhãn nội dung theo chuẩn YouTube mới", "Chiến lược xây dựng lòng tin qua sự hiện diện thật", "Kiểm chứng thông tin đa nguồn tránh sai lệch", "Tối ưu hóa quy trình sản xuất nội dung chuyên nghiệp và an toàn"]
        },
        "seo": {
          "descriptionAnalysis": "Phân tích mô tả kênh: Đã chuẩn SEO chưa? Có đủ từ khóa chính chưa? Cần viết lại như thế nào cho hấp dẫn?",
          "tagFocusAdvice": "Góp ý về bộ thẻ hiện tại và bộ thẻ nên dùng để tăng đề xuất",
          "keywordOptimization": "Đề xuất những từ khóa quan trọng kênh nên thêm vào Title/Description"
        },
        "branding": {
          "logoFeedback": "Dựa trên ảnh Logo thực tế, hãy nhận xét về tính thẩm mỹ.",
          "bannerFeedback": "Dựa trên ảnh Banner thực tế."
        },
        "descriptionFeedback": {
          "strengths": "Tốt ở đâu",
          "weaknesses": "Yêu chỗ nào",
          "rewritten": "Viết lại mô tả"
        },
        "thumbnailFeedback": {
          "analysis": "Đánh giá thumbnail các video gần đây",
          "advice": "Lời khuyên"
        },
        "titleFeedback": {
          "analysis": "Review style title",
          "formulas": ["Công thức 1", "Công thức 2", "Công thức 3"],
          "samples": ["Mẫu 1", "Mẫu 2", "Mẫu 3"]
        },
        "nicheAnalysis": {
          "currentNiche": "Ngách đang làm",
          "subNiche": "Ngách phụ tiềm năng",
          "competition": "Thấp/Trung bình/Cao",
          "growthPotential": "Thấp/Trung bình/Cao",
          "advice": "Lời khuyên"
        },
        "performance": {
          "analysis": "Đánh giá tỷ lệ view/sub/video"
        },
        "monetization": {
          "probability": "Cao/Trung bình/Thấp",
          "estimatedRPM": "Dự đoán RPM",
          "analysis": "Phân tích khả năng kiếm tiền",
          "isPotentiallyMonetized": true
        },
        "improvement": {
          "urgent": "Sửa ngay",
          "optimizeLater": "Làm dần",
          "strategy30Days": ["Việc 1", "Việc 2", "Việc 3"],
          "nextIdeas": ["Video 1", "Video 2", "Video 3", "Video 4", "Video 5"]
        },
        "conclusion": {
          "potential": "Có tiềm năng không",
          "focusPoint": "Điểm tập trung cốt lõi",
          "verdict": "Kết luận"
        }
      }`;

      const contents = inlineData ? {
        parts: [
          { inlineData },
          { text: prompt }
        ]
      } : prompt;

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents,
      });

      const responseText = response.text || '';
      const cleanJson = responseText.replace(/```json|```/g, '').trim();
      const analysisData = JSON.parse(cleanJson);
      
      const analysis: ChannelAIAnalysis = {
        ...analysisData,
        topTags: finalTopTags,
        topKeywords: finalTopKeywords
      };
      
      // Ghi đè trạng thái dựa trên dữ liệu thật nếu có
      // SANITY CHECK: Điều kiện YPP 2026 (1000 sub + 4000h xem hoặc 10M view Shorts)
      const subCount = parseInt(data.statistics.subscriberCount) || 0;
      const totalViews = parseInt(data.statistics.viewCount) || 0;
      
      // Ước tính khả năng đạt điều kiện YPP
      const hasSubCondition = subCount >= 1000;
      const hasFanFundingCondition = subCount >= 500; // Mốc hỗ trợ thấp hơn (hội viên, super chat)
      
      // Vì API không trả về giờ xem công khai 12 tháng, ta dùng tổng view làm chỉ số phụ (ước tính)
      // Thường 4000h xem tương đương khoảng 100k-200k view video dài tùy retention
      const estimatedWatchTimePass = totalViews > 150000; 

      const isActuallyMonetized = realMonetization && hasSubCondition;

      let monetizationStatusMsg = 'KHÔNG ĐỦ ĐIỀU KIỆN';
      if (isActuallyMonetized) {
        monetizationStatusMsg = 'ĐÃ BẬT KIẾM TIỀN';
      } else if (hasSubCondition) {
        monetizationStatusMsg = 'ĐANG CHỜ / CHƯA BẬT';
      } else if (hasFanFundingCondition) {
        monetizationStatusMsg = 'ĐỦ ĐIỀU KIỆN NHỎ (FAN)';
      }

      return {
        ...analysis,
        isConfirmedMonetized: isActuallyMonetized,
        monetizationConfidence: subCount < 500 ? 'Rất thấp (Sub quá thấp)' : (realMonetization ? 'Cao (Xác thực thực tế)' : 'Trung bình (Phân tích)'),
        // @ts-ignore - Thêm status message tùy chỉnh
        monetizationStatusLabel: monetizationStatusMsg
      };

    } catch (e) {
      console.error("AI Channel Analysis Error:", e);
      return {
        overview: { niche: "Thiếu sót", mainContent: "-", targetAudience: "-", strengths: "-", weaknesses: "-", channelFormat: "-" },
        branding: { logoFeedback: "-", bannerFeedback: "-" },
        descriptionFeedback: { strengths: "-", weaknesses: "-", rewritten: "-" },
        thumbnailFeedback: { analysis: "-", advice: "-" },
        titleFeedback: { analysis: "-", formulas: [], samples: [] },
        nicheAnalysis: { currentNiche: "-", subNiche: "-", competition: "-", growthPotential: "-", advice: "-" },
        performance: { analysis: "-" },
        monetization: { probability: "-", estimatedRPM: "-", analysis: "-", isPotentiallyMonetized: false },
        seo: { descriptionAnalysis: "-", tagFocusAdvice: "-", keywordOptimization: "-" },
        improvement: { urgent: "-", optimizeLater: "-", strategy30Days: [], nextIdeas: [] },
        conclusion: { potential: "-", focusPoint: "-", verdict: "-" },
        isConfirmedMonetized: false
      };
    }
  };

  const handleCheckVideo = async () => {
    setError(null);
    setLoading(true);
    const videoId = extractVideoId(url);

    if (!videoId) {
      setError("Link YouTube không hợp lệ. Vui lòng kiểm tra lại.");
      setLoading(false);
      return;
    }

    try {
      const apiUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${videoId}&key=${apiKey}`;
      const response = await fetch(apiUrl);
      const data = await response.json();

      if (data.items && data.items.length > 0) {
        const item = data.items[0];
        const cat = CATEGORY_MAP[item.snippet.categoryId] || { en: "Unknown", vi: "Không xác định", desc: "Không có dữ liệu loại video này." };
        
        // Fetch channel info for country and custom URL
        let channelCountry = "Không rõ";
        let channelCustomUrl = "";
        try {
          const chanRes = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=brandingSettings,snippet&id=${item.snippet.channelId}&key=${apiKey}`);
          const chanData = await chanRes.json();
          if (chanData.items?.[0]) {
            if (chanData.items[0].brandingSettings?.channel?.country) {
              channelCountry = chanData.items[0].brandingSettings.channel.country;
            }
            if (chanData.items[0].snippet?.customUrl) {
              channelCustomUrl = chanData.items[0].snippet.customUrl;
            }
          }
        } catch (e) {
          console.warn("Could not fetch channel details");
        }

        // Fetch top comments to check for pinned comments
        let commentsList = [];
        try {
          const commentApiUrl = `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${videoId}&maxResults=10&order=relevance&key=${apiKey}`;
          const commentRes = await fetch(commentApiUrl);
          const commentData = await commentRes.json();
          if (commentData.items) {
            commentsList = commentData.items.map((c: any) => ({
              textDisplay: c.snippet.topLevelComment.snippet.textDisplay,
              authorDisplayName: c.snippet.topLevelComment.snippet.authorDisplayName,
              authorChannelId: c.snippet.topLevelComment.snippet.authorChannelId.value,
              likeCount: c.snippet.topLevelComment.snippet.likeCount,
              publishedAt: c.snippet.topLevelComment.snippet.publishedAt
            }));
          }
        } catch (e) {
          console.warn("Could not fetch comments");
        }
        
        const baseData: Partial<VideoData> = {
          id: videoId,
          title: item.snippet.title,
          channelTitle: item.snippet.channelTitle,
          channelId: item.snippet.channelId,
          channelCustomUrl: channelCustomUrl,
          publishedAt: item.snippet.publishedAt,
          description: item.snippet.description,
          tags: item.snippet.tags || [],
          categoryId: item.snippet.categoryId,
          categoryName: cat.en,
          categoryVi: cat.vi,
          thumbnails: item.snippet.thumbnails,
          statistics: item.statistics,
          duration: item.contentDetails.duration,
          normalizedUrl: `https://www.youtube.com/watch?v=${videoId}`,
          checkedAt: new Date().toISOString(),
          channelCountry: channelCountry,
          comments: commentsList,
        };

        // Call AI
        const analysis = await analyzeWithAI(baseData);
        const finalData = { ...baseData, aiAnalysis: analysis.ai, seoSuggestions: analysis.seo } as VideoData;
        
        setVideoData(finalData);
        setSuccessMessage("Phân tích Video thành công!");
        setLibrary(prev => {
          const newItem: LibraryItem = { ...finalData, type: 'video' };
          const filtered = prev.filter(v => v.id !== videoId);
          return [newItem, ...filtered];
        });
      } else {
        // Limited data if API key fails or no results
        const fallback: VideoData = {
          id: videoId,
          title: "Video không lấy được tiêu đề (Kiểm tra Khóa truy cập)",
          channelTitle: "Không rõ",
          channelId: "",
          publishedAt: "",
          description: "Vui lòng thêm Khóa truy cập để lấy đầy đủ dữ liệu.",
          tags: [],
          categoryId: "0",
          categoryName: "Chưa có dữ liệu",
          categoryVi: "Chưa có dữ liệu",
          thumbnails: { 
            high: { url: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` } 
          },
          statistics: { viewCount: "0", likeCount: "0", commentCount: "0" },
          duration: "",
          normalizedUrl: `https://www.youtube.com/watch?v=${videoId}`,
          checkedAt: new Date().toISOString(),
        };
        setVideoData(fallback);
        throw new Error("Không thể lấy dữ liệu video. Vui lòng kiểm tra link video hoặc API Key (Video có thể ở chế độ Riêng tư).");
      }
    } catch (err) {
      console.error(err);
      if (!apiKey) {
        setError("Chưa kích hoạt Khóa truy cập. App chỉ hiển thị thông tin cơ bản. Hãy thêm Khóa dữ liệu để lấy đầy đủ phân tích.");
      } else {
        setError("Không thể lấy dữ liệu video đầy đủ. Có thể video riêng tư, link sai hoặc Khóa chưa đúng.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCheckChannel = async (overrideUrl?: string | React.MouseEvent | React.FormEvent) => {
    setError(null);
    setLoading(true);
    setChannelData(null);

    const targetUrl = typeof overrideUrl === 'string' ? overrideUrl : channelUrl;
    const info = extractChannelInfo(targetUrl);
    if (!info) {
      setError("Link kênh YouTube không hợp lệ. Ví dụ: youtube.com/@tenkenh hoặc youtube.com/channel/ID");
      setLoading(false);
      return;
    }

    try {
      let finalChannelId = '';
      let channelDataRes = null;

      if (info.type === 'id') {
        finalChannelId = info.value;
      } else if (info.type === 'handle') {
        // Try forHandle API (Best for @handles)
        const handleUrl = `https://www.googleapis.com/youtube/v3/channels?part=id,snippet,statistics,brandingSettings,status,contentDetails,topicDetails&forHandle=@${info.value}&key=${apiKey}`;
        const res = await fetch(handleUrl);
        channelDataRes = await res.json();
        if (channelDataRes.items && channelDataRes.items.length > 0) {
          finalChannelId = channelDataRes.items[0].id;
        }
      } else if (info.type === 'username') {
        // Try forUsername API (Legacy)
        const userUrl = `https://www.googleapis.com/youtube/v3/channels?part=id,snippet,statistics,brandingSettings,status,contentDetails,topicDetails&forUsername=${info.value}&key=${apiKey}`;
        const res = await fetch(userUrl);
        channelDataRes = await res.json();
        if (channelDataRes.items && channelDataRes.items.length > 0) {
          finalChannelId = channelDataRes.items[0].id;
        }
      }

      // Fallback search if still no ID
      if (!finalChannelId) {
        const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&maxResults=1&q=${info.value}&key=${apiKey}`;
        const searchRes = await fetch(searchUrl);
        const searchData = await searchRes.json();
        
        if (searchData.items && searchData.items.length > 0) {
          finalChannelId = searchData.items[0].id.channelId;
        } else {
          throw new Error("Không tìm thấy kênh bằng Handle/Username này. Vui lòng kiểm tra lại link.");
        }
      }

      // If we don't have the full channel data yet, fetch it
      if (!channelDataRes || !channelDataRes.items || channelDataRes.items.length === 0) {
        const chanUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,brandingSettings,status,contentDetails,topicDetails&id=${finalChannelId}&key=${apiKey}`;
        const res = await fetch(chanUrl);
        channelDataRes = await res.json();
      }

      if (channelDataRes.items && channelDataRes.items.length > 0) {
        const item = channelDataRes.items[0];
        
        // Fetch latest video info to check monetization signs
        let latestVideoInfo = undefined;
        try {
          const uploadsPlaylistId = item.contentDetails?.relatedPlaylists?.uploads;
          if (uploadsPlaylistId) {
            const playlistUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&playlistId=${uploadsPlaylistId}&maxResults=1&key=${apiKey}`;
            const playlistRes = await fetch(playlistUrl);
            const playlistData = await playlistRes.json();
            
            if (playlistData.items?.[0]) {
              const videoId = playlistData.items[0].contentDetails.videoId;
              const videoUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${videoId}&key=${apiKey}`;
              const videoRes = await fetch(videoUrl);
              const videoData = await videoRes.json();
              
              if (videoData.items?.[0]) {
                latestVideoInfo = {
                  id: videoId,
                  licensedContent: videoData.items[0].contentDetails.licensedContent,
                  viewCount: videoData.items[0].statistics.viewCount,
                  categoryId: videoData.items[0].snippet?.categoryId
                };
              }
            }
          }
        } catch (vErr) {
          console.warn("Could not fetch latest video details", vErr);
        }

        // Fetch recent popular videos (15 newest)
        let popularVideos: ChannelData['popularVideos'] = [];
        try {
          const popularUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${finalChannelId}&order=date&type=video&maxResults=15&key=${apiKey}`;
          const popularRes = await fetch(popularUrl);
          const popularData = await popularRes.json();
          
          if (popularData.items && popularData.items.length > 0) {
            const videoIds = popularData.items.map((v: any) => v.id.videoId).join(',');
            const vDetailsUrl = `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet&id=${videoIds}&key=${apiKey}`;
            const vDetailsRes = await fetch(vDetailsUrl);
            const vDetailsData = await vDetailsRes.json();
            
            popularVideos = popularData.items.map((v: any) => {
              const details = vDetailsData.items?.find((d: any) => d.id === v.id.videoId);
              return {
                id: v.id.videoId,
                title: v.snippet.title,
                thumbnail: v.snippet.thumbnails.high?.url || v.snippet.thumbnails.default?.url || "",
                viewCount: details?.statistics?.viewCount || '0',
                publishedAt: v.snippet.publishedAt,
                tags: details?.snippet?.tags || []
              };
            });
          }
        } catch (pErr) {
          console.warn("Could not fetch popular videos", pErr);
        }

        const baseChan: ChannelData = {
          id: item.id,
          title: item.snippet.title,
          description: item.snippet.description,
          customUrl: item.snippet.customUrl,
          publishedAt: item.snippet.publishedAt,
          thumbnails: item.snippet.thumbnails,
          statistics: item.statistics,
          brandingSettings: item.brandingSettings,
          status: item.status,
          topicDetails: item.topicDetails,
          latestVideo: latestVideoInfo,
          popularVideos: popularVideos,
          checkedAt: new Date().toISOString()
        };

        const analysis = await analyzeChannelWithAI(baseChan);
        const finalChan = { ...baseChan, aiAnalysis: analysis };
        setChannelData(finalChan);
        setSuccessMessage("Phân tích Kênh thành công!");
        setLibrary(prev => {
          const newItem: LibraryItem = { ...finalChan, type: 'channel' };
          const filtered = prev.filter(v => v.id !== finalChan.id);
          return [newItem, ...filtered];
        });
      } else {
        throw new Error("Không lấy được dữ liệu chi tiết kênh.");
      }
    } catch (err: any) {
      setError(err.message || "Đã xảy ra sự cố khi kiểm tra kênh.");
    } finally {
      setLoading(false);
    }
  };

  const getVideoReport = (data: VideoData) => {
    return `BÁO CÁO PHÂN TÍCH VIDEO YOUTUBE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. VÙNG 1 – THÔNG SỐ VIDEO
- Lượt xem: ${formatNumber(data.statistics.viewCount)}
- Lượt thích: ${formatNumber(data.statistics.likeCount)}
- Lượt bình luận: ${formatNumber(data.statistics.commentCount)}
- Thời lượng: ${formatDuration(data.duration)}
- Giờ đăng (VN): ${formatDate(data.publishedAt, 'Asia/Ho_Chi_Minh')}
- Giờ gốc (UTC): ${formatDate(data.publishedAt, 'UTC')}
- RPM ước tính: $${getRPMByCategoryId(data.categoryId).min.toFixed(2)} – $${getRPMByCategoryId(data.categoryId).max.toFixed(2)} / 1.000 view
- Category: ${data.categoryVi} (${data.categoryName})

2. VÙNG 2 – THÔNG SỐ NỘI DUNG
- Tiêu đề video: ${data.title}
- Link video: ${data.normalizedUrl}
- Tên kênh: ${data.channelTitle}
- Channel ID: ${data.channelId}
- Video ID: ${data.id}
- Quốc gia kênh: ${data.channelCountry || 'Không rõ'}
- Category ID: ${data.categoryId}
- Thời gian check: ${formatDate(data.checkedAt, 'Asia/Ho_Chi_Minh')}

3. VÙNG 3 – MÔ TẢ & TAG
★ MÔ TẢ:
${data.description}

★ TAGS:
${data.tags.length > 0 ? data.tags.join(', ') : 'Không có dữ liệu tags'}

4. VÙNG 4 – ĐÁNH GIÁ TỔNG QUAN & CẢI TIẾN
- Đánh giá Tiêu đề:
  Nhận xét: ${data.aiAnalysis?.titleAnalysis?.comment || 'N/A'}
  Điểm mạnh: ${data.aiAnalysis?.titleAnalysis?.strengths || 'N/A'}
  Cần cải thiện: ${data.aiAnalysis?.titleAnalysis?.weaknesses || 'N/A'}
  Gợi ý: ${Array.isArray(data.aiAnalysis?.titleAnalysis?.suggestions) ? data.aiAnalysis.titleAnalysis.suggestions.join('; ') : data.aiAnalysis?.titleAnalysis?.suggestions || 'N/A'}
- Đánh giá Mô tả:
  Nhận xét: ${data.aiAnalysis?.descriptionAnalysis?.comment || 'N/A'}
  Điểm mạnh: ${data.aiAnalysis?.descriptionAnalysis?.strengths || 'N/A'}
  Cần cải thiện: ${data.aiAnalysis?.descriptionAnalysis?.weaknesses || 'N/A'}
  Gợi ý: ${data.aiAnalysis?.descriptionAnalysis?.suggestions || 'N/A'}
- Đánh giá Thumbnail:
  Nhận xét: ${data.aiAnalysis?.thumbnailAnalysis?.comment || 'N/A'}
  Điểm mạnh: ${data.aiAnalysis?.thumbnailAnalysis?.strengths || 'N/A'}
  Cần cải thiện: ${data.aiAnalysis?.thumbnailAnalysis?.weaknesses || 'N/A'}
  Gợi ý: ${data.aiAnalysis?.thumbnailAnalysis?.suggestions || 'N/A'}
- Đánh giá Tag:
  Nhận xét: ${data.aiAnalysis?.tagsHashtagsAnalysis?.comment || 'N/A'}
  Điểm mạnh: ${data.aiAnalysis?.tagsHashtagsAnalysis?.strengths || 'N/A'}
  Cần cải thiện: ${data.aiAnalysis?.tagsHashtagsAnalysis?.weaknesses || 'N/A'}
  Gợi ý: ${data.aiAnalysis?.tagsHashtagsAnalysis?.suggestions || 'N/A'}
- Đánh giá Chủ đề:
  Nhận xét: ${data.aiAnalysis?.topicAnalysis?.summary || 'N/A'}
  Điểm mạnh: ${data.aiAnalysis?.topicAnalysis?.strengths || 'N/A'}
  Cần cải thiện: ${data.aiAnalysis?.topicAnalysis?.weaknesses || 'N/A'}
  Gợi ý: ${data.aiAnalysis?.topicAnalysis?.suggestions || 'N/A'}
- Đánh giá CTA & Bình luận:
  Trạng thái: ${data.aiAnalysis?.pinnedCommentAnalysis?.hasPinnedComment ? 'Đã ghim' : 'Chưa ghim'}
  Nhận xét: ${data.aiAnalysis?.pinnedCommentAnalysis?.feedback || 'N/A'}
  Gợi ý: ${data.aiAnalysis?.pinnedCommentAnalysis?.suggestion || 'N/A'}

5. VÙNG 5 – PHÂN TÍCH NỘI DUNG
★ PHÂN TÍCH NỘI DUNG VIDEO:
${data.aiAnalysis?.contentAnalysisList?.map(item => `• ${item}`).join('\n') || 'Đang cập nhật...'}

★ PHÂN TÍCH PHONG CÁCH VIDEO:
${data.aiAnalysis?.styleAnalysisList?.map(item => `• ${item}`).join('\n') || 'Đang cập nhật...'}

★ KẾT LUẬN CUỐI CÙNG:
- Nhận định: ${data.aiAnalysis?.conclusionSummary?.finalVerdict || 'N/A'}
- Trạng thái: ${data.aiAnalysis?.conclusionSummary?.currentStatus || 'N/A'}
- Hạn chế lớn nhất: ${data.aiAnalysis?.conclusionSummary?.biggestWeakness || 'N/A'}
- 3 việc cần làm ngay:
${data.aiAnalysis?.conclusionSummary?.top3Fixes?.map((fix, i) => `  ${i+1}. ${fix}`).join('\n') || '  N/A'}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;
  };

  const downloadTxt = (data: VideoData) => {
    const content = getVideoReport(data);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Naming format: Mo ta video [Channel Name] (accent-free)
    const safeChannelTitle = removeVietnameseTones(data.channelTitle);
    link.download = `Mo ta video [${safeChannelTitle}].txt`;
    
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadSectionTxt = (title: string, content: string, channelTitle: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeChannelTitle = removeVietnameseTones(channelTitle);
    link.download = `${title} [${safeChannelTitle}].txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getSEOReportText = (data: VideoData) => {
    return `PHÂN TÍCH SEO - ${data.title}
Kênh: ${data.channelTitle}
Link: ${data.normalizedUrl}

1. ĐỀ XUẤT TIÊU ĐỀ:
${data.seoSuggestions?.titles.map(t => "- " + t).join('\n')}

2. NHẬN XÉT TIÊU ĐỀ:
- Độ dài: ${data.title.length} ký tự (${data.seoSuggestions?.titleLengthRating})
- Nhận xét: ${data.seoSuggestions?.titleFeedback}

3. TỪ KHÓA (TAGS) ĐỀ XUẤT:
${data.seoSuggestions?.tags.join(', ')}

4. HASHTAGS:
${data.seoSuggestions?.hashtags.join(' ')}

5. TỪ KHÓA CHÍNH:
${data.seoSuggestions?.primaryKeyword}

6. MÔ TẢ ĐỀ XUẤT:
${data.seoSuggestions?.description}`.trim();
  };

  const downloadSEOTxt = (data: VideoData) => {
    const content = getSEOReportText(data);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeChannelTitle = removeVietnameseTones(data.channelTitle);
    link.download = `Phan Tich SEO [${safeChannelTitle}].txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredLibrary = library.filter(item => {
    const searchLower = searchQuery.toLowerCase();
    const titleMatch = item.title.toLowerCase().includes(searchLower);
    const idMatch = item.id.includes(searchQuery);
    
    let otherMatches = false;
    if (item.type === 'video') {
      const channelMatch = item.channelTitle.toLowerCase().includes(searchLower);
      const categoryMatch = item.categoryVi.toLowerCase().includes(searchLower);
      const tagsMatch = item.tags.some(t => t.toLowerCase().includes(searchLower));
      otherMatches = channelMatch || categoryMatch || tagsMatch;
    }

    const matchesSearch = titleMatch || idMatch || otherMatches;
    const matchesCategory = filterCategory === 'all' || (item.type === 'video' && item.categoryId === filterCategory);
    
    return matchesSearch && matchesCategory;
  });

  const clearLibrary = () => {
    setLibrary([]);
  };

  const exportLibraryJson = () => {
    const blob = new Blob([JSON.stringify(library, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `youtube-toolbox-library-${new Date().getTime()}.json`;
    link.click();
  };

  // Close library on Esc
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsLibraryOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  // --- Render ---

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      <AnimatePresence>
        {successMessage && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20, x: '-50%' }}
            animate={{ opacity: 1, scale: 1, y: '-50%', x: '-50%' }}
            exit={{ opacity: 0, scale: 0.9, y: 20, x: '-50%' }}
            className="fixed top-1/2 left-1/2 z-[100] px-8 py-5 bg-blue-600 border border-blue-500 shadow-2xl shadow-blue-500/30 rounded-2xl flex items-center gap-4 text-white font-bold text-lg"
            style={{ transform: 'translate(-50%, -50%)' }}
          >
            <div className="p-2 bg-blue-500 rounded-full">
              <CheckCircle2 size={24} className="text-white" />
            </div>
            {successMessage}
          </motion.div>
        )}
      </AnimatePresence>
      <Toaster position="top-right" reverseOrder={false} />
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 flex items-center justify-center overflow-hidden rounded-full">
              <img src="https://yt3.googleusercontent.com/Gug5UDLjPMRBto68HqZvJCSryebEkqiI2_9qV_8y16ZKIVLgxYBFx_PyUYZStcTzSc3v7TLq=s900-c-k-c0x00ffffff-no-rj" alt="logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">YouTube Toolbox</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">VĂN THẾ WEB</p>
            </div>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button 
              onClick={() => setActiveTab('checker')}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'checker' ? 'bg-white text-sky-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'}`}
            >
              Kiểm tra Video
            </button>
            <button 
              onClick={() => setActiveTab('monetization')}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'monetization' ? 'bg-white text-sky-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'}`}
            >
              Kiểm tra link kênh
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={handleReset}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-900 border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all shadow-sm group cursor-pointer active:scale-95"
            >
              <RotateCcw size={18} className="group-hover:-rotate-180 transition-transform duration-500" />
              <span className="hidden sm:inline">Làm mới</span>
            </button>
            <button 
              onClick={() => setIsLibraryOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-900 border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all shadow-sm group relative cursor-pointer active:scale-95"
            >
              <Library size={18} className="group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Thư viện dự án</span>
              {library.length > 0 && (
                <span className="absolute -top-2 -right-2 w-6 h-6 bg-sky-600 border-2 border-white rounded-full text-[10px] text-sky-50 flex items-center justify-center animate-bounce">
                  {library.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        
        {activeTab === 'monetization' ? (
          <div className="space-y-8">
            <Card className="p-6 md:p-8 border-2 border-amber-50">
              <div className="space-y-6">
                <div>
                  <SectionTitle icon={Zap}>Kiểm tra thông tin kênh</SectionTitle>
                  <p className="text-sm text-slate-500 font-medium">Phân tích toàn diện stats kênh: Subscriber, Views, Region và khả năng Monetization.</p>
                </div>
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-3 flex items-center">
                      <img src="https://yt3.googleusercontent.com/Gug5UDLjPMRBto68HqZvJCSryebEkqiI2_9qV_8y16ZKIVLgxYBFx_PyUYZStcTzSc3v7TLq=s900-c-k-c0x00ffffff-no-rj" alt="youtube icon" className="w-6 h-6 rounded-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <input 
                      type="text" 
                      value={channelUrl}
                      onChange={(e) => setChannelUrl(e.target.value)}
                      placeholder="Dán link kênh (ví dụ: youtube.com/@TenKenh)"
                      className="w-full pl-12 pr-12 py-4 bg-slate-100 border-none rounded-2xl focus:ring-2 focus:ring-amber-500 font-medium outline-none transition-all"
                    />
                    {channelUrl && (
                      <button 
                        onClick={() => setChannelUrl('')}
                        className="absolute inset-y-0 right-4 flex items-center text-slate-400 hover:text-amber-500 cursor-pointer"
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                  </div>
                  <button 
                    onClick={handleCheckChannel}
                    disabled={loading}
                    className="bg-amber-100 hover:bg-amber-200 border border-amber-200 disabled:bg-slate-300 text-amber-900 px-8 py-4 rounded-2xl font-bold shadow-md transition-all flex items-center justify-center gap-2 min-w-[180px] cursor-pointer active:scale-95"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
                    ) : <Search size={20} />}
                    {loading ? `Đang xử lý ${loadingProgress}%...` : "Kiểm tra Kênh"}
                  </button>
                </div>

                {error && (
                  <div className="p-4 bg-amber-50 text-amber-600 rounded-xl flex items-start gap-3 border border-amber-100">
                    <AlertCircle className="shrink-0 mt-0.5" size={20} />
                    <p className="text-sm font-medium">{error}</p>
                  </div>
                )}
              </div>
            </Card>

            {channelData && (
              <div className="space-y-8 animate-in fade-in duration-700">
                {/* 1. Channel Header */}
                <Card className="relative overflow-visible">
                  {/* Banner */}
                  <div className="h-40 w-full bg-slate-200 relative overflow-hidden">
                    {channelData.brandingSettings?.image?.bannerExternalUrl ? (
                      <img src={channelData.brandingSettings.image.bannerExternalUrl} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-r from-amber-400 to-amber-600 opacity-20" />
                    )}
                  </div>
                  
                  <div className="p-6 md:p-8 pt-0 -mt-12 flex flex-col md:flex-row gap-8 relative">
                    <div className="shrink-0">
                      <img 
                        src={channelData.thumbnails.high?.url || channelData.thumbnails.default?.url} 
                        className="w-32 h-32 rounded-3xl border-4 border-white shadow-2xl object-cover" 
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-1 mt-14 md:mt-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                      <div className="space-y-1">
                        <h2 className="text-3xl font-black text-slate-900 group/title">
                          <a 
                            href={channelData.customUrl ? `https://www.youtube.com/${channelData.customUrl}` : `https://www.youtube.com/channel/${channelData.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors"
                          >
                            {channelData.title}
                            <CheckCircle2 size={24} className="text-blue-500" />
                          </a>
                        </h2>
                        <a 
                          href={channelData.customUrl ? `https://www.youtube.com/${channelData.customUrl}` : `https://www.youtube.com/channel/${channelData.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-lg font-bold text-slate-500 hover:text-blue-500 transition-colors cursor-pointer"
                        >
                          {channelData.customUrl || `@${channelData.id}`}
                        </a>
                      </div>
                      <div className="grid grid-cols-2 gap-2 w-full">
                        <button 
                          onClick={() => {
                            const link = channelData.customUrl ? `https://www.youtube.com/${channelData.customUrl}` : `https://www.youtube.com/channel/${channelData.id}`;
                            navigator.clipboard.writeText(link);
                            setCopiedChannelLink(true);
                            setTimeout(() => setCopiedChannelLink(false), 3000);
                          }}
                          className={`px-3 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all border cursor-pointer active:scale-95 w-full ${copiedChannelLink ? 'bg-green-50 text-green-600 border-green-200' : 'bg-white text-black border-slate-200 hover:bg-slate-50 shadow-sm'}`}
                        >
                          {copiedChannelLink ? <Check size={14} /> : <Link size={14} />}
                          {copiedChannelLink ? "Đã copy link" : "Sao chép link"}
                        </button>
                        <div className="px-3 py-2.5 bg-amber-50 text-amber-600 rounded-xl text-xs font-black border border-amber-100 flex items-center justify-center gap-2 w-full">
                          {channelData.brandingSettings?.channel?.country ? (
                            <>
                              <span>{COUNTRY_MAP[channelData.brandingSettings.channel.country]?.flag || "🌐"}</span>
                              <span className="truncate">{COUNTRY_MAP[channelData.brandingSettings.channel.country]?.name || channelData.brandingSettings.channel.country}</span>
                            </>
                          ) : 'Quốc tế'}
                        </div>
                        <CopyButton 
                          text={channelData.id}
                          className="px-3 py-2.5 bg-blue-50 text-blue-600 rounded-xl text-[11px] font-black border border-blue-100 flex items-center justify-center gap-1.5 cursor-pointer hover:bg-blue-100 transition-all active:scale-95 shadow-sm w-full break-all"
                        >
                          {channelData.id}
                        </CopyButton>
                        <div className="px-3 py-2.5 bg-slate-100 text-slate-900 border border-slate-200 rounded-xl text-xs font-black flex items-center justify-center gap-2 w-full">
                          <Calendar size={14} /> {new Date(channelData.publishedAt).getFullYear()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6 pt-0">
                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Người đăng ký</p>
                      <p className="text-3xl font-black text-slate-900">{formatNumber(channelData.statistics.subscriberCount)}</p>
                    </div>
                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tổng lượt xem</p>
                      <p className="text-3xl font-black text-slate-900">{formatNumber(channelData.statistics.viewCount)}</p>
                    </div>
                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tổng Video</p>
                      <p className="text-3xl font-black text-slate-900">{formatNumber(channelData.statistics.videoCount)}</p>
                    </div>
                  </div>
                </Card>

                {/* 2. Analysis & Monetization */}
                <div className="flex flex-col gap-8">
                  <Card className="p-8 bg-slate-50 text-slate-900 border-2 border-slate-200 shadow-xl relative overflow-hidden">
                    {channelData.aiAnalysis?.isConfirmedMonetized && (
                      <div className="absolute top-0 right-0 px-8 py-1 bg-green-600 text-white text-[10px] font-black uppercase rotate-45 translate-x-6 translate-y-4 shadow-sm">
                        Đã bật KT
                      </div>
                    )}
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-xl font-black flex items-center gap-3">
                        <Zap size={24} className="text-amber-500 fill-amber-500" /> Trạng thái kiếm tiền
                      </h3>
                      <div className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${
                        channelData.aiAnalysis?.isConfirmedMonetized ? 'bg-green-100 text-green-700 border border-green-200' : 
                        // @ts-ignore
                        channelData.aiAnalysis?.monetizationStatusLabel?.includes('ĐỦ ĐIỀU KIỆN') ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                        'bg-red-100 text-red-700 border border-red-200'
                      }`}>
                        {/* @ts-ignore */}
                        {channelData.aiAnalysis?.monetizationStatusLabel || 'KHÔNG RÕ'}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                      {/* Cột trái: Tiến trình YPP */}
                      <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Tiến trình YPP (Dự đoán)</p>
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between items-end mb-1">
                              <span className="text-xs font-bold text-slate-600">Đăng ký (Yêu cầu 1,000)</span>
                              <span className="text-xs font-black text-slate-900">{parseInt(channelData.statistics.subscriberCount).toLocaleString()} / 1,000</span>
                            </div>
                            <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-blue-500 transition-all duration-1000" 
                                style={{ width: `${Math.min(100, (parseInt(channelData.statistics.subscriberCount) / 1000) * 100)}%` }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between items-end mb-1">
                              <span className="text-xs font-bold text-slate-600">Tổng View (Mốc 150k ~ 4k giờ)</span>
                              <span className="text-xs font-black text-slate-900">{parseInt(channelData.statistics.viewCount).toLocaleString()} / 150,000</span>
                            </div>
                            <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-amber-500 transition-all duration-1000" 
                                style={{ width: `${Math.min(100, (parseInt(channelData.statistics.viewCount) / 150000) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-2 leading-tight italic mb-3">* Ước tính dựa trên view. Giờ xem thực tế có thể khác.</p>
                        
                        <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                          <p className="text-sm text-slate-700 leading-relaxed font-medium">
                            <span className="font-black text-slate-400 uppercase text-xs tracking-widest block mb-1">Đánh giá kênh:</span>
                            "{channelData.aiAnalysis?.monetization?.analysis}"
                          </p>
                        </div>
                      </div>

                      {/* Cột phải: 2 ô chỉ số & Phân tích kỹ thuật */}
                      <div className="flex flex-col gap-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm group hover:border-amber-200 transition-all flex flex-col justify-between">
                            <div>
                              <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1 group-hover:text-amber-600 transition-colors">Check</p>
                              <p className="text-[11px] font-bold text-slate-400 mb-1 leading-tight">Độ tin cậy: {channelData.aiAnalysis?.monetizationConfidence || 'Trung bình'}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <p className={`text-sm font-black leading-tight ${channelData.aiAnalysis?.isConfirmedMonetized ? 'text-green-600' : 'text-slate-400'}`}>
                                {channelData.aiAnalysis?.isConfirmedMonetized ? 'Xác thực mã nguồn' : ''}
                              </p>
                              <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${channelData.aiAnalysis?.isConfirmedMonetized ? 'bg-green-100/20 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                {channelData.aiAnalysis?.isConfirmedMonetized ? '99%' : '85%'}
                              </span>
                            </div>
                          </div>
                          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm group hover:border-green-200 transition-all flex flex-col justify-between">
                            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1 group-hover:text-green-600 transition-colors">RPM Ước tính</p>
                            <p className="text-xl font-black text-green-600 leading-tight">{channelData.aiAnalysis?.monetization?.estimatedRPM}</p>
                          </div>
                        </div>

                        {/* Phân tích kỹ thuật */}
                        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
                          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Phân tích kỹ thuật</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-1.5 gap-x-4">
                            <div className="flex items-center gap-2">
                              <div className={`p-1.5 rounded-lg ${channelData.latestVideo?.licensedContent ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                                <CheckCircle2 size={12} />
                              </div>
                              <span className="text-xs font-bold text-slate-600">Bản quyền ổn</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className={`p-1.5 rounded-lg ${channelData.brandingSettings?.channel?.unsubscribedTrailer ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                                <CheckCircle2 size={12} />
                              </div>
                              <span className="text-xs font-bold text-slate-600">Có Trailer</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className={`p-1.5 rounded-lg ${parseInt(channelData.statistics.subscriberCount) >= 1000 ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                                <CheckCircle2 size={12} />
                              </div>
                              <span className="text-xs font-bold text-slate-600">Đủ 1k Sub</span>
                            </div>
                            {channelData.latestVideo?.categoryId && (
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-blue-100 text-blue-600">
                                  <Zap size={12} />
                                </div>
                                <span className="text-xs font-bold text-slate-600">
                                  Ngách: ${getRPMByCategoryId(channelData.latestVideo.categoryId).min.toFixed(1)}-${getRPMByCategoryId(channelData.latestVideo.categoryId).max.toFixed(1)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Thẻ Tags & Từ khóa hàng đầu (Dữ liệu thực từ API) */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-2">
                        {/* Thẻ Tags hàng đầu */}
                        <div className="p-5 bg-white border border-slate-200 rounded-3xl shadow-sm relative group">
                            <CopyButton 
                              text={channelData.aiAnalysis?.topTags?.map(t => t.name).join(', ') || ''}
                              className="absolute top-4 right-4 flex items-center gap-1 text-[10px] font-black text-black transition-colors cursor-pointer bg-white px-2 py-1 rounded-md border border-slate-200 shadow-sm"
                              iconSize={10}
                              showText
                            />
                          <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                             <Zap size={14} className="text-amber-500" /> Phân tích Thẻ (Tags analysis)
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {channelData.aiAnalysis?.topTags?.map((tag, i) => (
                              <motion.div 
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.03 }}
                                key={i} 
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100/80 border border-slate-200 rounded-xl group hover:border-slate-400 transition-all cursor-default"
                              >
                                <span className="text-[11px] font-bold text-slate-600">{tag.name}</span>
                                <span className="px-2 py-0.5 bg-slate-800 text-white rounded-lg text-[9px] font-black">{tag.count}</span>
                              </motion.div>
                            ))}
                            {(!channelData.aiAnalysis?.topTags || channelData.aiAnalysis.topTags.length === 0) && (
                              <p className="text-xs text-slate-400 italic">Không có dữ liệu thẻ...</p>
                            )}
                          </div>
                        </div>

                        {/* Từ khóa hàng đầu */}
                        <div className="p-5 bg-white border border-slate-200 rounded-3xl shadow-sm relative group">
                            <CopyButton 
                              text={channelData.aiAnalysis?.topKeywords?.map(k => k.name).join(', ') || ''}
                              className="absolute top-4 right-4 flex items-center gap-1 text-[10px] font-black text-black transition-colors cursor-pointer bg-white px-2 py-1 rounded-md border border-slate-200 shadow-sm"
                              iconSize={10}
                              showText
                            />
                          <h4 className="text-[11px] font-black text-blue-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                             <Star size={14} className="text-blue-500" /> Từ khóa tiêu đề (Top keywords)
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {channelData.aiAnalysis?.topKeywords?.map((kw, i) => (
                              <motion.div 
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.03 }}
                                key={i} 
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-xl group hover:border-blue-300 transition-all cursor-default"
                              >
                                <span className="text-[11px] font-bold text-blue-600">{kw.name}</span>
                                <span className="px-2 py-0.5 bg-blue-500 text-white rounded-lg text-[9px] font-black">{kw.count}</span>
                              </motion.div>
                            ))}
                            {(!channelData.aiAnalysis?.topKeywords || channelData.aiAnalysis.topKeywords.length === 0) && (
                              <p className="text-xs text-blue-300 italic">Đang tổng hợp...</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
                
                {/* Most Viewed Videos Section */}
                {channelData.popularVideos && channelData.popularVideos.length > 0 && (
                  <Card className="p-8 md:p-10 border-2 border-slate-100 bg-white">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="p-3 bg-red-100 text-red-600 rounded-2xl shadow-lg shadow-red-100/50">
                        <Star size={24} />
                      </div>
                      <div>
                        <h3 className="text-2xl font-black text-slate-900 leading-none">Video Gần Đây & Phổ Biến</h3>
                            <p className="text-[10px] font-black text-slate-400 mt-2 uppercase tracking-widest">Dữ liệu video mới nhất được tổng hợp trực tiếp từ YouTube</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {channelData.popularVideos.slice(0, 9).map((video, index) => {
                        const viewsPerDay = Math.round(parseInt(video.viewCount) / (Math.max(1, Math.floor((new Date().getTime() - new Date(video.publishedAt).getTime()) / (1000 * 60 * 60 * 24)))));
                        
                        return (
                          <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.05 }}
                            key={video.id} 
                            className="group cursor-pointer bg-slate-50/30 p-3 rounded-[2.5rem] border border-transparent hover:border-slate-200 hover:bg-white transition-all shadow-sm hover:shadow-xl" 
                            onClick={() => {
                              setUrl(`https://youtube.com/watch?v=${video.id}`);
                              setActiveTab('checker');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                          >
                            <div className="relative rounded-[2rem] overflow-hidden aspect-video mb-4 border border-slate-200">
                              <img src={video.thumbnail} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={video.title} referrerPolicy="no-referrer" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <div className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white border border-white/40">
                                  <Play size={24} fill="currentColor" />
                                </div>
                              </div>
                              <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/70 backdrop-blur-sm text-white text-[9px] font-black rounded-lg border border-white/10">
                                {formatNumber(video.viewCount)}
                              </div>
                            </div>

                            <div className="px-1">
                              <h4 className="text-[14px] font-black text-slate-900 line-clamp-2 leading-tight group-hover:text-indigo-600 transition-colors h-9">{video.title}</h4>
                              
                              <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100">
                                <div className="space-y-0.5">
                                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Ngày đăng</p>
                                  <p className="text-[9px] font-bold text-slate-600 leading-tight">
                                    {formatDate(video.publishedAt, getTimeZoneByCountry(channelData.brandingSettings?.channel?.country))}
                                  </p>
                                </div>
                                <div className="space-y-0.5 text-right flex flex-col justify-center">
                                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">View/Ngày</p>
                                  <p className="text-[12px] font-black text-green-600">{formatNumber(viewsPerDay.toString())}</p>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </Card>
                )}

                {/* 3. Định vị kênh & Chiến lược phát triển */}
                <Card className="p-8 flex flex-col bg-white border-2 border-slate-100">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-black flex items-center gap-3 text-slate-800">
                      <Target size={24} className="text-blue-500" /> Định vị kênh & Chiến lược
                    </h3>
                  </div>
                  
                  <div className="flex-1 space-y-4">
                    {/* Bố trí lại 4 mục định vị thành các block hàng ngang giống Chi tiết chiến lược */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                          🎯 Ngách chính
                        </h4>
                        <p className="text-sm font-bold text-slate-700">{channelData.aiAnalysis?.overview?.niche || "Đang phân tích..."}</p>
                      </div>

                      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                          📱 Loại nội dung
                        </h4>
                        <p className="text-sm font-bold text-slate-700">{channelData.aiAnalysis?.overview?.mainContent || "Đang phân tích..."}</p>
                      </div>

                      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                          🔎 Ngách phụ tiềm năng
                        </h4>
                        <p className="text-sm font-bold text-slate-700">{channelData.aiAnalysis?.nicheAnalysis?.subNiche || "Đang phân tích..."}</p>
                      </div>

                      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                          👥 Đối tượng người xem
                        </h4>
                        <p className="text-sm font-bold text-slate-700">{channelData.aiAnalysis?.overview?.targetAudience || "Đang phân tích..."}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl shadow-sm text-center flex flex-col justify-center min-h-[80px]">
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Độ cạnh tranh</p>
                        <p className={`text-lg font-black ${channelData.aiAnalysis?.nicheAnalysis?.competition === 'Cao' ? 'text-amber-500' : 'text-green-500'}`}>{channelData.aiAnalysis?.nicheAnalysis?.competition}</p>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl shadow-sm text-center flex flex-col justify-center min-h-[80px]">
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Tiềm năng</p>
                        <p className={`text-lg font-black text-indigo-600`}>{channelData.aiAnalysis?.nicheAnalysis?.growthPotential}</p>
                      </div>
                    </div>

                    <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100">
                      <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">📝 Chi tiết chiến lược</h4>
                      <p className="text-sm font-medium text-slate-700 leading-relaxed">{channelData.aiAnalysis?.nicheAnalysis?.advice}</p>
                    </div>
                  </div>
                </Card>

                {/* 5. Khám kênh – Phân tích chuyên sâu */}
                {channelData.aiAnalysis && (
                  <Card className="p-8 md:p-10 border-2 border-indigo-50 bg-white">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl shadow-lg shadow-indigo-100/50">
                        <Search size={24} />
                      </div>
                      <div>
                        <h3 className="text-2xl font-black text-slate-900 leading-none uppercase">Đánh giá nhận diện thương hiệu & Thumbnail</h3>
                        <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest">Khám kênh – Phân tích chuyên sâu</p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <GrowthCard 
                          title="Nhận diện thương hiệu (Branding)" 
                          content={`Logo/Avatar: ${channelData.aiAnalysis.branding?.logoFeedback}\n\nBanner: ${channelData.aiAnalysis.branding?.bannerFeedback}`} 
                          icon={Target} 
                          color="indigo" 
                        />
                        <GrowthCard 
                          title="Ảnh bìa Video (Thumbnail)" 
                          content={`${channelData.aiAnalysis.thumbnailFeedback?.analysis}\n\n💡 Lời khuyên: ${channelData.aiAnalysis.thumbnailFeedback?.advice}`} 
                          icon={ImagePlay} 
                          color="blue" 
                        />
                      </div>

                      {/* Đánh giá Mô tả & SEO */}
                      <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-100">
                        <h4 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                            <FileText size={14} /> Phân tích mô tả & SEO kênh
                        </h4>
                        
                        <div className="space-y-4">
                          {/* Dữ liệu thô từ API để đối chiếu */}
                          <div className="grid md:grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                            <div className="relative group">
                              <CopyButton 
                                text={channelData.aiAnalysis?.topTags?.map(t => t.name).join(', ') || ''}
                                className="absolute -top-1 right-0 flex items-center gap-1 text-[10px] font-black text-black hover:text-red-500 transition-colors cursor-pointer border border-slate-200 bg-white px-2 py-0.5 rounded-md shadow-sm"
                                iconSize={10}
                                showText
                              />
                              <p className="text-xs font-black text-slate-400 uppercase mb-3 tracking-widest flex items-center gap-2">Thẻ (Tags) hiện tại</p>
                              <div className="flex flex-wrap gap-1.5">
                                {channelData.aiAnalysis?.topTags?.map((tag, i) => (
                                  <div key={i} className="flex items-center gap-1 px-2 py-0.5 bg-white border border-slate-200 rounded-lg">
                                    <span className="text-[10px] font-bold text-slate-500">#{tag.name}</span>
                                    <span className="text-[10px] font-black text-slate-400 opacity-60">({tag.count})</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="relative group">
                              <CopyButton 
                                text={channelData.aiAnalysis?.topKeywords?.map(k => k.name).join(', ') || ''}
                                className="absolute -top-1 right-0 flex items-center gap-1 text-[10px] font-black text-black hover:text-blue-500 transition-colors cursor-pointer border border-slate-200 bg-white px-2 py-0.5 rounded-md shadow-sm"
                                iconSize={10}
                                showText
                              />
                              <p className="text-xs font-black text-slate-400 uppercase mb-3 tracking-widest flex items-center gap-2">Từ khóa hiện tại</p>
                              <div className="flex flex-wrap gap-1.5">
                                {channelData.aiAnalysis?.topKeywords?.map((kw, i) => (
                                  <div key={i} className="flex items-center gap-1 px-2 py-0.5 bg-white border border-blue-100 rounded-lg">
                                    <span className="text-[10px] font-bold text-blue-500">{kw.name}</span>
                                    <span className="text-[10px] font-black text-blue-300">({kw.count})</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Mô tả kênh</p>
                            <p className="text-sm text-slate-700 leading-relaxed italic font-medium">
                              "{channelData.aiAnalysis?.seo?.descriptionAnalysis}"
                            </p>
                          </div>
                          
                          <div className="grid md:grid-cols-2 gap-4 pt-4 border-t border-emerald-200/30">
                            <div className="p-4 bg-white rounded-xl shadow-sm border border-emerald-100/50">
                              <p className="text-xs font-black text-emerald-600 uppercase mb-2 tracking-widest">Góp ý bộ thẻ (Tags)</p>
                              <p className="text-sm text-slate-600 font-medium leading-relaxed">{channelData.aiAnalysis?.seo?.tagFocusAdvice}</p>
                            </div>
                            <div className="p-4 bg-white rounded-xl shadow-sm border border-emerald-100/50">
                              <p className="text-xs font-black text-emerald-600 uppercase mb-2 tracking-widest">Từ khóa tiềm năng</p>
                              <p className="text-sm text-slate-600 font-medium leading-relaxed">{channelData.aiAnalysis?.seo?.keywordOptimization}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100">
                        <h4 className="text-xs font-black text-amber-600 uppercase tracking-widest mb-4">Nhận xét Tiêu đề (Title)</h4>
                        <p className="text-sm font-medium text-slate-700 mb-4">{channelData.aiAnalysis.titleFeedback?.analysis}</p>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-200">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Công thức phổ biến</p>
                            <ul className="list-disc list-inside text-sm text-slate-600 space-y-1 font-medium">
                              {channelData.aiAnalysis.titleFeedback?.formulas?.map((f, i) => <li key={i}>{f}</li>)}
                            </ul>
                          </div>
                          <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-200">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Mẫu tiêu biểu</p>
                            <ul className="list-disc list-inside text-sm text-slate-600 space-y-1 font-medium">
                              {channelData.aiAnalysis.titleFeedback?.samples?.map((s, i) => <li key={i}>{s}</li>)}
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="p-6 bg-indigo-50 rounded-2xl border border-indigo-100">
                        <h4 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-4">Phân tích mô tả kênh</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                           <div className="p-4 bg-white rounded-xl shadow-sm border border-emerald-100">
                             <p className="text-sm font-bold text-green-600 mb-2">Điểm mạnh:</p>
                             <p className="text-sm text-slate-700 font-medium">{channelData.aiAnalysis.descriptionFeedback?.strengths}</p>
                           </div>
                           <div className="p-4 bg-white rounded-xl shadow-sm border border-red-100">
                             <p className="text-sm font-bold text-red-500 mb-2">Điểm yếu:</p>
                             <p className="text-sm text-slate-700 font-medium">{channelData.aiAnalysis.descriptionFeedback?.weaknesses}</p>
                           </div>
                        </div>
                      </div>

                      {/* Cảnh báo / Giải pháp nội dung AI (Nếu có) */}
                      {channelData.aiAnalysis?.aiContentPolicy?.isDetected && (
                        <div className="p-5 bg-amber-50 rounded-2xl border-2 border-amber-100 shadow-sm mt-6">
                          <h4 className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                             <AlertTriangle size={14} /> Cảnh báo: Nguồn gốc nội dung & Tính chính danh
                          </h4>
                          <p className="text-sm text-slate-700 leading-relaxed mb-4">
                            {channelData.aiAnalysis.aiContentPolicy.analysis}
                          </p>
                          <div className="space-y-2">
                            <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wider">Lộ trình giải pháp an toàn:</p>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {channelData.aiAnalysis.aiContentPolicy.solutions.map((sol, i) => (
                                <li key={i} className="flex items-start gap-2 text-xs text-slate-600 bg-white p-2 rounded-lg border border-amber-50 font-medium">
                                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                                  {sol}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                )}

                {/* 6. Góp ý cải thiện kênh */}
                {channelData.aiAnalysis && (
                  <Card className="p-8 md:p-10 border-2 border-amber-50 bg-white">
                     <div className="flex items-center gap-4 mb-8">
                      <div className="p-3 bg-amber-100 text-amber-600 rounded-2xl shadow-lg shadow-amber-100/50">
                        <Zap size={24} />
                      </div>
                      <div>
                        <h3 className="text-2xl font-black text-slate-900 leading-none">Góp ý cải thiện kênh</h3>
                        <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest">Định hướng thực thi dành cho chủ kênh</p>
                      </div>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-6">
                        <div className="p-5 bg-red-50 rounded-2xl border border-red-100">
                          <h4 className="text-xs font-black text-red-600 uppercase tracking-widest mb-2">🔥 Việc cần làm gấp (Hôm nay)</h4>
                          <p className="text-sm font-medium text-slate-700">{channelData.aiAnalysis.improvement?.urgent}</p>
                        </div>
                        <div className="p-5 bg-white shadow-sm rounded-2xl border border-slate-200">
                          <h4 className="text-xs font-black text-slate-600 uppercase tracking-widest mb-2">⏳ Tối ưu dần (Tháng này)</h4>
                          <p className="text-sm font-medium text-slate-700">{channelData.aiAnalysis.improvement?.optimizeLater}</p>
                        </div>
                        <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100">
                          <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest mb-2">💡 Ý tưởng Video tiếp theo</h4>
                          <ul className="list-disc list-inside space-y-1.5 text-sm text-slate-700">
                            {channelData.aiAnalysis.improvement?.nextIdeas?.map((n, i) => <li key={i}>{n}</li>)}
                          </ul>
                        </div>
                      </div>
                      
                      <div className="space-y-6">
                        <div className="p-6 bg-indigo-50 rounded-2xl border border-indigo-100 h-full">
                          <h4 className="text-sm font-black text-indigo-600 uppercase tracking-widest mb-4">🚀 Roadmap 30 ngày tới</h4>
                          <ol className="list-decimal list-inside space-y-3 text-sm text-slate-700 font-medium">
                            {channelData.aiAnalysis.improvement?.strategy30Days?.map((s, i) => <li key={i} className="pl-1">{s}</li>)}
                          </ol>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 p-6 bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-40 h-40 bg-red-500/20 blur-3xl rounded-full" />
                      <div className="relative z-10 space-y-4">
                        <h4 className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-2 border-b border-slate-700/60 pb-3 flex items-center gap-2">
                           <Star size={16} /> Kết luận chuyên gia về kênh
                        </h4>
                        <div className="grid md:grid-cols-2 gap-4">
                           <div className="p-3 bg-white/10 rounded-xl">
                             <p className="text-[10px] text-slate-300 uppercase tracking-widest mb-1">Tiềm năng kênh</p>
                             <p className="text-white font-black text-lg">{channelData.aiAnalysis.conclusion?.potential}</p>
                           </div>
                           <div className="p-3 bg-white/10 rounded-xl">
                             <p className="text-[10px] text-slate-300 uppercase tracking-widest mb-1">Trọng tâm cốt lõi</p>
                             <p className="text-white font-black text-lg">{channelData.aiAnalysis.conclusion?.focusPoint}</p>
                           </div>
                        </div>
                        <p className="text-white text-base leading-relaxed italic border-l-4 border-red-500 pl-4 mt-4 text-opacity-90">
                          "{channelData.aiAnalysis.conclusion?.verdict}"
                        </p>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Technical Details Card */}
                <Card className="p-8 bg-slate-50 border-2 border-slate-200">
                  <SectionTitle icon={Info}>Chi tiết dữ liệu kỹ thuật</SectionTitle>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="p-4 bg-white rounded-xl shadow-sm">
                      <p className="text-[10px] font-black text-slate-400 mb-1">CHANNEL ID</p>
                      <p className="text-xs font-mono font-bold text-slate-800">{channelData.id}</p>
                    </div>
                    <div className="p-4 bg-white rounded-xl shadow-sm">
                      <p className="text-[10px] font-black text-slate-400 mb-1">NGÀY THÀNH LẬP</p>
                      <p className="text-xs font-bold text-slate-800">
                        {formatDate(channelData.publishedAt, getTimeZoneByCountry(channelData.brandingSettings?.channel?.country))}
                      </p>
                    </div>
                    <div className="p-4 bg-white rounded-xl shadow-sm">
                      <p className="text-[10px] font-black text-slate-400 mb-1">TRẠNG THÁI RIÊNG TƯ</p>
                      <p className="text-xs font-bold text-slate-800 uppercase tracking-widest text-green-600">{channelData.status?.privacyStatus}</p>
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Input Section */}
            <Card className="p-6 md:p-8 border-2 border-red-50">
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-4 flex items-center text-slate-400">
                      <Search size={20} />
                    </div>
                    <input 
                      type="text" 
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="Dán link YouTube (Watch, Shorts, Embed...)"
                      className="w-full pl-12 pr-12 py-4 bg-slate-100 border-none rounded-2xl focus:ring-2 focus:ring-sky-500 font-medium outline-none transition-all"
                    />
                    {url && (
                      <button 
                        onClick={() => setUrl('')}
                        className="absolute inset-y-0 right-4 flex items-center text-slate-400 hover:text-sky-500 cursor-pointer"
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                  </div>
                  <button 
                    onClick={handleCheckVideo}
                    disabled={loading}
                    className="bg-sky-100 hover:bg-sky-200 border border-sky-200 disabled:bg-slate-300 text-sky-700 px-8 py-4 rounded-2xl font-bold shadow-md transition-all flex items-center justify-center gap-2 min-w-[180px] cursor-pointer active:scale-95"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-sky-600 border-t-transparent rounded-full animate-spin" />
                    ) : <History size={20} />}
                    {loading ? `Đang xử lý ${loadingProgress}%...` : "Kiểm tra Video"}
                  </button>
                </div>

                {error && (
                  <div className="p-4 bg-amber-50 text-amber-600 rounded-xl flex items-start gap-3 border border-amber-100 animate-in fade-in slide-in-from-top-2">
                    <AlertCircle className="shrink-0 mt-0.5" size={20} />
                    <p className="text-sm font-medium">{error}</p>
                  </div>
                )}

                {/* API Key Settings */}
                <div className="border-t border-slate-100 pt-6">
                  <button 
                    onClick={() => setShowApiKeySettings(!showApiKeySettings)}
                    className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    <Key size={16} />
                    Khóa truy cập dữ liệu
                    {showApiKeySettings ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  
                  <AnimatePresence>
                    {showApiKeySettings && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4">
                          {!isAdminMode ? (
                            <div className="flex flex-col gap-3">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Khu vực Admin (Cần mã khóa)</p>
                              <div className="flex gap-2">
                                <input 
                                  type="text"
                                  inputMode="numeric"
                                  value={adminPasscode}
                                  onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                                    setAdminPasscode(val);
                                    setShowPasscodeError(false);
                                    if (val === ADMIN_PASSCODE) {
                                      setIsAdminMode(true);
                                      setAdminPasscode(''); 
                                    } else if (val.length === 4) {
                                      setShowPasscodeError(true);
                                    }
                                  }}
                                  placeholder="••••"
                                  className={`flex-1 px-4 py-2 bg-slate-50 border ${showPasscodeError ? 'border-red-300' : 'border-slate-200'} rounded-xl text-sm outline-none focus:border-red-500 font-bold tracking-[1em] text-center`}
                                />
                              </div>
                              {showPasscodeError && <p className="text-[10px] font-bold text-amber-500">Mã khóa không chính xác!</p>}
                            </div>
                          ) : (
                            <div className="flex flex-col gap-3">
                              <div className="flex items-center justify-between">
                                <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Đang ở chế độ Admin</p>
                                <button 
                                  onClick={() => setIsAdminMode(false)}
                                  className="text-[10px] font-bold text-slate-400 hover:text-red-500 underline cursor-pointer"
                                >
                                  Đóng Admin
                                </button>
                              </div>
                              <div className="flex flex-col md:flex-row gap-3">
                                <div className="relative flex-1">
                                  <input 
                                    type={showKey ? "text" : "password"}
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                    placeholder="Cập nhật Khóa dữ liệu..."
                                    className="w-full pl-4 pr-12 py-3 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-red-500"
                                  />
                                  <button 
                                    onClick={() => setShowKey(!showKey)}
                                    className="absolute inset-y-0 right-4 flex items-center text-slate-400 cursor-pointer"
                                  >
                                    {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                                  </button>
                                </div>
                                {apiKey === DEFAULT_YT_API_KEY ? (
                                  <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
                                    <CheckCircle2 size={16} />
                                    <span className="text-xs font-bold">Khóa mặc định</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-xl border border-green-100">
                                    <CheckCircle2 size={16} />
                                    <span className="text-xs font-bold">Khóa tùy chỉnh</span>
                                  </div>
                                )}
                              </div>
                              <button 
                                onClick={() => setApiKey(DEFAULT_YT_API_KEY)}
                                className="text-[10px] font-bold text-slate-400 hover:text-blue-500 transition-all cursor-pointer"
                              >
                                Khôi phục Khóa mặc định
                              </button>
                            </div>
                          )}
                        </div>
                        <p className="mt-4 text-[10px] text-slate-400 uppercase font-black tracking-widest">Lưu ý: Khóa này giúp truy suất dữ liệu kỹ thuật chuẩn xác nhất.</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </Card>

            {videoData && (
              <div className="space-y-8 animate-in fade-in duration-1000">
                
                {/* ZONE 1: Video Stats & RPM */}
                <Card className="p-6 md:p-8 bg-white border-2 border-slate-100 shadow-xl shadow-slate-200/50">
                  <div className="flex flex-col md:flex-row gap-8">
                    <div className="md:w-1/3 shrink-0 space-y-4">
                      <div className="relative group overflow-hidden rounded-2xl shadow-lg border border-slate-100 aspect-video">
                        <img 
                          src={videoData.thumbnails.maxres?.url || videoData.thumbnails.high?.url} 
                          alt={videoData.title}
                          className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                           <button 
                             onClick={() => window.open(videoData.normalizedUrl, '_blank')}
                             className="pointer-events-auto w-14 h-14 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all backdrop-blur-md"
                             title="Xem trên YouTube"
                           >
                              <Play size={24} className="fill-white ml-1" />
                           </button>
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4 gap-2">
                          <button 
                            onClick={() => window.open(videoData.thumbnails.maxres?.url || videoData.thumbnails.high?.url, '_blank')}
                            className="flex-1 py-2 bg-white/20 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest rounded-xl border border-white/30 hover:bg-white/40 transition-all flex items-center justify-center gap-2"
                          >
                            <ExternalLink size={14} /> Mở ảnh
                          </button>
                          <button 
                            onClick={() => {
                              const url = videoData.thumbnails.maxres?.url || videoData.thumbnails.high?.url;
                              if (url) downloadImage(url, `thumbnail-${videoData.id}.jpg`);
                            }}
                            className="flex-1 py-2 bg-white/20 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest rounded-xl border border-white/30 hover:bg-white/40 transition-all flex items-center justify-center gap-2"
                          >
                            <Download size={14} /> Tải về
                          </button>
                        </div>
                      </div>
                      
                      <div className="p-5 bg-amber-50 rounded-2xl border border-amber-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 text-amber-100 group-hover:text-amber-200 transition-colors">
                          <Zap size={80} strokeWidth={1} />
                        </div>
                        <div className="relative z-10">
                          <p className="text-[10px] font-black text-amber-800 uppercase tracking-widest mb-1 flex items-center gap-2">
                            <Zap size={14} className="fill-amber-600" /> RPM ước tính (Chủ đề)
                          </p>
                          <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-black text-amber-900 leading-none">
                              ${getRPMByCategoryId(videoData.categoryId).min.toFixed(2)} - ${getRPMByCategoryId(videoData.categoryId).max.toFixed(2)}
                            </span>
                            <span className="text-[10px] font-bold text-amber-600/70 uppercase">/ 1k views</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 space-y-6">
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                          { label: 'Lượt xem', value: formatNumber(videoData.statistics.viewCount), icon: Eye, color: 'blue' },
                          { label: 'Lượt thích', value: formatNumber(videoData.statistics.likeCount), icon: Heart, color: 'red' },
                          { label: 'Bình luận', value: formatNumber(videoData.statistics.commentCount), icon: MessageCircle, color: 'green' },
                          { label: 'Thời lượng', value: formatDuration(videoData.duration), icon: Clock, color: 'indigo' }
                        ].map((stat, i) => (
                          <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-md transition-all">
                            <stat.icon size={16} className={`text-${stat.color}-500 mb-2`} />
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{stat.label}</p>
                            <p className="text-lg font-black text-slate-900">{stat.value}</p>
                          </div>
                        ))}
                      </div>

                      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex flex-col sm:flex-row gap-6">
                          <div className="flex-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Giờ đăng (Việt Nam)</p>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 font-bold text-xs border border-red-200">VN</div>
                              <p className="text-base font-black text-slate-800">{formatDate(videoData.publishedAt, 'Asia/Ho_Chi_Minh')}</p>
                            </div>
                          </div>
                          <div className="flex-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Giờ đăng (Quốc tế)</p>
                            <div className="flex items-center gap-3 text-slate-500">
                              <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs border border-slate-300 uppercase">UTC</div>
                              <p className="text-base font-bold">{formatDate(videoData.publishedAt, 'UTC')}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-6 pt-6 border-t border-slate-200/60 flex flex-col sm:flex-row items-center justify-center gap-4">
                          <a 
                            href={`https://youtube.com/channel/${videoData.channelId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-50 hover:bg-slate-100 rounded-2xl text-slate-700 transition-all border border-slate-200"
                          >
                             <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">KÊNH YOUTUBE:</span>
                             <span className="text-sm font-black text-blue-600 hover:underline truncate max-w-[200px]">{videoData.channelTitle}</span>
                          </a>
                          <button 
                            onClick={(e) => {
                              e.preventDefault();
                              setActiveTab('monetization');
                              setChannelUrl(videoData.channelId);
                              handleCheckChannel(videoData.channelId);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-red-700 transition-all active:scale-95 shadow-lg shadow-red-100 border border-red-500"
                          >
                            <Search size={18} /> Phân tích kênh này
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* ZONE 2: Content Details */}
                <Card className="p-6 md:p-8 bg-slate-50 border-2 border-slate-200">
                  <div className="flex items-center justify-between mb-8 border-b border-slate-200 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-red-600 text-white rounded-xl shadow-lg shadow-red-200">
                        <LayoutGrid size={24} />
                      </div>
                      <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Chi tiết nội dung kỹ thuật</h3>
                    </div>
                    <div className="flex gap-2">
                       <button 
                        onClick={() => downloadTxt(videoData)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl border border-slate-200 hover:bg-slate-200 transition-all shadow-sm active:scale-95 text-sm font-bold"
                        title="Tải báo cáo .TXT"
                      >
                        <Download size={18} /> Tải TXT
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <DataItem icon={Type} label="Tiêu đề video" value={videoData.title} />
                    <DataItem icon={Link} label="Link Video" value={<a href={videoData.normalizedUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all">{videoData.normalizedUrl}</a>} />
                    
                    <DataItem 
                      icon={Youtube}
                      label="Tên kênh" 
                      value={
                        <a href={videoData.channelCustomUrl ? `https://www.youtube.com/${videoData.channelCustomUrl}` : `https://www.youtube.com/channel/${videoData.channelId}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-blue-600 hover:underline">
                          {videoData.channelTitle} <CheckCircle2 size={12} className="text-blue-500" />
                        </a>
                      } 
                    />
                    <DataItem icon={Hash} label="Channel ID" value={videoData.channelId} />
                    
                    <DataItem icon={Globe} label="Quốc gia kênh" value={videoData.channelCountry && COUNTRY_MAP[videoData.channelCountry] ? `${COUNTRY_MAP[videoData.channelCountry].flag} ${COUNTRY_MAP[videoData.channelCountry].name}` : (videoData.channelCountry || "Unknown")} />
                    <DataItem icon={Hash} label="Video ID" value={videoData.id} />
                    
                    <DataItem icon={FolderOpen} label="Category ID" value={videoData.categoryId} />
                    <DataItem icon={Tag} label="Category Name" value={videoData.categoryName} />
                    
                    <DataItem icon={FolderOpen} label="Category tiếng Việt" value={videoData.categoryVi} />

                    <DataItem icon={Clock} label="Giờ UTC (Gốc)" value={formatDate(videoData.publishedAt, 'UTC')} />
                    <DataItem icon={Clock} label="Thời lượng" value={formatDuration(videoData.duration)} />

                    <DataItem icon={Clock} label="Giờ VN (GMT+7)" value={formatDate(videoData.publishedAt, 'Asia/Ho_Chi_Minh')} />
                    <DataItem icon={Eye} label="Lượt xem video" value={formatNumber(videoData.statistics.viewCount)} />

                    <DataItem icon={ThumbsUp} label="Số lượt thích" value={formatNumber(videoData.statistics.likeCount)} />
                    <DataItem icon={MessageSquare} label="Số lượt bình luận" value={formatNumber(videoData.statistics.commentCount)} />

                    <DataItem icon={Calendar} label="Thời gian check" value={videoData.checkedAt ? formatDate(videoData.checkedAt, 'Asia/Ho_Chi_Minh') : "Đang kiểm tra..."} />
                  </div>
                </Card>

                {/* ZONE 3: Description & Tags */}
                <div className="grid md:grid-cols-2 gap-8">
                  <Card className="p-6 md:p-8 flex flex-col min-h-[400px]">
                    <div className="flex items-center justify-between mb-6">
                       <SectionTitle icon={FileText}>Mô tả Video (Description)</SectionTitle>
                       <CopyButton text={videoData.description} className="p-2 bg-slate-100 text-slate-500 rounded-lg hover:text-red-500 transition-all" />
                    </div>
                    <div className="flex-1 p-5 bg-slate-50/50 rounded-2xl border border-slate-100 whitespace-pre-wrap break-words text-slate-700 text-sm leading-relaxed overflow-y-auto max-h-[500px]">
                      {renderTextWithLinks(videoData.description) || "Không có mô tả cho video này."}
                    </div>
                  </Card>

                  <Card className="p-6 md:p-8 flex flex-col min-h-[400px]">
                    <div className="flex items-center justify-between mb-6">
                      <SectionTitle icon={Hash}>Dàn Tags Video</SectionTitle>
                      <CopyButton text={videoData.tags.join(', ')} className="p-2 bg-slate-100 text-slate-500 rounded-lg hover:text-red-500 transition-all" />
                    </div>
                    <div className="flex-1 p-5 bg-slate-50/50 rounded-2xl border border-slate-100 overflow-y-auto max-h-[500px]">
                      <div className="flex flex-wrap gap-2">
                        {videoData.tags.length > 0 ? videoData.tags.map((tag, idx) => (
                          <div key={idx} className="px-3 py-2 bg-white text-slate-700 text-xs font-bold rounded-xl border border-slate-200 shadow-sm flex items-center gap-2 group hover:border-red-200 transition-all">
                            <Tag size={12} className="text-slate-300 group-hover:text-red-400" />
                            {tag}
                          </div>
                        )) : <div className="text-slate-400 italic font-medium px-4 py-8 w-full text-center">Video này không sử dụng tags.</div>}
                      </div>
                    </div>
                    <div className="mt-6 pt-6 border-t border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Từ khóa chính SEO</p>
                      <p className="text-lg font-black text-slate-900 px-1">{videoData.seoSuggestions?.primaryKeyword || "Đang phân tích..."}</p>
                    </div>
                  </Card>
                </div>

                {/* ZONE 4: Overall Assessment & Improvements */}
                <div className="space-y-6">
                  <SectionTitle 
                    icon={Sparkles}
                    action={
                      <button
                        onClick={() => {
                          const formatSection = (title: string, data: any) => {
                            if (!data) return `Đánh giá ${title}:\nChưa có phân tích\n\n`;
                            let text = `Đánh giá ${title}:\n${data.comment || data.summary || 'Chưa có phân tích'}\n`;
                            if (data.strengths) text += `Điểm mạnh: ${data.strengths}\n`;
                            if (data.weaknesses) text += `Cần cải thiện: ${data.weaknesses}\n`;
                            if (data.suggestions) {
                              text += `Gợi ý:\n`;
                              if (Array.isArray(data.suggestions)) {
                                text += data.suggestions.map((s: string) => `- ${s}`).join('\n') + '\n';
                              } else {
                                text += `- ${data.suggestions}\n`;
                              }
                            }
                            return text + '\n';
                          };

                          let content = `========== ĐÁNH GIÁ TỔNG QUAN - CẢI TIẾN VIDEO ==========\n\n`;
                          content += formatSection('Tiêu đề (Title)', videoData.aiAnalysis?.titleAnalysis);
                          content += formatSection('Mô tả (Description)', videoData.aiAnalysis?.descriptionAnalysis);
                          content += formatSection('Thumbnail', videoData.aiAnalysis?.thumbnailAnalysis);
                          content += formatSection('Tags & Hashtags', videoData.aiAnalysis?.tagsHashtagsAnalysis);
                          content += formatSection('Chủ đề & Xu hướng', videoData.aiAnalysis?.topicAnalysis);

                          const pinnedComment = videoData.aiAnalysis?.pinnedCommentAnalysis;
                          content += `Đánh giá Bình luận ghim:\n`;
                          content += `Trạng thái: ${pinnedComment?.hasPinnedComment ? 'Đã ghim' : 'Chưa ghim'}\n`;
                          content += `Nhận xét: ${pinnedComment?.feedback || 'Chưa có phân tích'}\n`;
                          if (pinnedComment?.suggestion) {
                            content += `Gợi ý: ${pinnedComment.suggestion}\n`;
                          }
                          content += '\n';

                          downloadSectionTxt('Danh Gia Tong Quan Cai Tien', content, videoData.channelTitle);
                        }}
                        className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors cursor-pointer active:scale-95"
                      >
                        <Download size={14} /> Tải TXT
                      </button>
                    }
                  >
                    Đánh giá tổng quan - Cải tiến video
                  </SectionTitle>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AssessmentCard 
                      title="Tiêu đề (Title)" 
                      icon={Type}
                      data={videoData.aiAnalysis?.titleAnalysis} 
                    />
                    <AssessmentCard 
                      title="Mô tả (Description)" 
                      icon={FileText}
                      data={videoData.aiAnalysis?.descriptionAnalysis} 
                    />
                    <AssessmentCard 
                      title="Thumbnail" 
                      icon={ImagePlay}
                      data={videoData.aiAnalysis?.thumbnailAnalysis} 
                    />
                    <AssessmentCard 
                      title="Tags & Hashtags"
                      icon={Hash} 
                      data={videoData.aiAnalysis?.tagsHashtagsAnalysis} 
                    >
                      {videoData.tags && videoData.tags.length > 0 && (
                        <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg">
                          <p className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1 mb-2">
                            <Tag size={10} /> Dữ liệu thực từ API ({videoData.tags.length} tags):
                          </p>
                          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1 custom-scrollbar">
                            {videoData.tags.map((tag: string, index: number) => (
                              <span key={index} className="inline-flex py-0.5 px-2 bg-white border border-slate-200 rounded-md text-[10px] items-center gap-1 text-slate-600 truncate max-w-full">
                                <Tag size={8} className="text-slate-400 shrink-0" />
                                <span className="truncate">{tag}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </AssessmentCard>
                    <AssessmentCard 
                      title="Chủ đề & Xu hướng" 
                      icon={TrendingUp}
                      data={videoData.aiAnalysis?.topicAnalysis} 
                    />
                    
                    {/* CTA/Pinned Comment Analysis consolidated here */}
                    <Card className="p-6 border-l-4 border-l-sky-500 bg-sky-50/20 shadow-sm relative group overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                         <Pin size={100} className="rotate-45" />
                      </div>
                      <div className="relative z-10 space-y-4">
                        <div className="flex items-center justify-between">
                           <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                             <Pin size={16} className="text-sky-600 rotate-45" /> Bình luận ghim
                           </h4>
                           <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${videoData.aiAnalysis?.pinnedCommentAnalysis?.hasPinnedComment ? 'bg-sky-100 text-sky-700 border border-sky-200' : 'bg-amber-100 text-amber-700 border border-amber-200'}`}>
                             {videoData.aiAnalysis?.pinnedCommentAnalysis?.hasPinnedComment ? 'Đã ghim' : 'Chưa ghim'}
                           </span>
                        </div>
                        {videoData.comments && videoData.comments.length > 0 && (
                          <div className="mt-2 p-3 bg-slate-50 border border-slate-100 rounded-lg">
                            <p className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1 mb-1">
                              <MessageSquare size={10} /> Dữ liệu thực từ API:
                            </p>
                            <div className="text-xs text-slate-800 max-h-32 overflow-y-auto custom-scrollbar pr-2">
                              <span className="font-bold">{videoData.comments.find((c: any) => c.authorChannelId === videoData.channelId)?.authorDisplayName || videoData.comments[0]?.authorDisplayName}: </span>
                              <span dangerouslySetInnerHTML={{ __html: videoData.comments.find((c: any) => c.authorChannelId === videoData.channelId)?.textDisplay || videoData.comments[0]?.textDisplay || '' }} />
                            </div>
                          </div>
                        )}
                        <p className="text-[13px] text-slate-800 font-medium leading-relaxed italic border-t border-slate-100 pt-3">
                           {videoData.aiAnalysis?.pinnedCommentAnalysis?.feedback || "Hệ thống chưa có phản hồi."}
                        </p>
                        <div className="p-4 bg-white rounded-xl border border-sky-100 shadow-sm relative group/copy">
                           <p className="text-[10px] font-bold text-sky-600 mb-2 uppercase tracking-widest">GỢI Ý:</p>
                           <p className="text-sm font-black text-slate-800 leading-relaxed italic">
                             "{videoData.aiAnalysis?.pinnedCommentAnalysis?.suggestion || "Hãy ghim một lời kêu gọi hành động ngay!"}"
                           </p>
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>

                {/* ZONE 5: Content & Style Analysis */}
                <div className="space-y-6">
                  <SectionTitle 
                    icon={ListChecks}
                    action={
                      <button
                        onClick={() => {
                          const content = `========== PHÂN TÍCH NỘI DUNG & PHONG CÁCH ==========\n\n` +
                            `★ PHÂN TÍCH NỘI DUNG VIDEO:\n` +
                            `${videoData.aiAnalysis?.contentAnalysisList?.map(i => `• ${i}`).join('\n') || 'Đang cập nhật...'}\n\n` +
                            `★ PHÂN TÍCH PHONG CÁCH VIDEO:\n` +
                            `${videoData.aiAnalysis?.styleAnalysisList?.map(i => `• ${i}`).join('\n') || 'Đang cập nhật...'}\n\n` +
                            `★ KẾT LUẬN CUỐI CÙNG:\n` +
                            `- Nhận định: ${videoData.aiAnalysis?.conclusionSummary?.finalVerdict || 'N/A'}\n` +
                            `- Trạng thái: ${videoData.aiAnalysis?.conclusionSummary?.currentStatus || 'N/A'}\n` +
                            `- Hạn chế lớn nhất: ${videoData.aiAnalysis?.conclusionSummary?.biggestWeakness || 'N/A'}\n\n` +
                            `- 3 việc cần làm ngay:\n` +
                            `${videoData.aiAnalysis?.conclusionSummary?.top3Fixes?.map((fix, idx) => `  ${idx + 1}. ${fix}`).join('\n') || '  N/A'}\n`;
                          downloadSectionTxt('Phan Tich Noi Dung Phong Cach', content, videoData.channelTitle);
                        }}
                        className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors cursor-pointer active:scale-95"
                      >
                        <Download size={14} /> Tải TXT
                      </button>
                    }
                  >
                    PHÂN TÍCH NỘI DUNG & PHONG CÁCH VIDEO
                  </SectionTitle>
                  <Card className="p-6 md:p-8 bg-white border-2 border-slate-200 shadow-xl shadow-slate-100 overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 opacity-50" />
                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10">
                      
                      {/* Content Analysis List */}
                      <div className="space-y-6">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                           <div className="flex items-center gap-3">
                              <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                                 <Target size={18} />
                              </div>
                              <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">Phân tích Nội dung</h4>
                           </div>
                           <CopyButton 
                             text={videoData.aiAnalysis?.contentAnalysisList?.join('\n') || ''}
                             className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors cursor-pointer active:scale-90"
                             iconSize={16}
                           />
                        </div>
                        <ul className="space-y-4">
                          {videoData.aiAnalysis?.contentAnalysisList?.map((item, i) => renderAnalysisItem(item, i, 'bg-indigo-400')) || <li className="text-slate-400 italic text-sm">Đang cập nhật phân tích nội dung...</li>}
                        </ul>
                      </div>

                      {/* Style Analysis List */}
                      <div className="space-y-6">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                           <div className="flex items-center gap-3">
                              <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                                 <Palette size={18} />
                              </div>
                              <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">Phân tích Phong cách</h4>
                           </div>
                           <CopyButton 
                             text={videoData.aiAnalysis?.styleAnalysisList?.join('\n') || ''}
                             className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-md transition-colors cursor-pointer active:scale-90"
                             iconSize={16}
                           />
                        </div>
                        <ul className="space-y-4">
                          {videoData.aiAnalysis?.styleAnalysisList?.map((item, i) => renderAnalysisItem(item, i, 'bg-purple-400')) || <li className="text-slate-400 italic text-sm">Đang cập nhật phân tích phong cách...</li>}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-10 pt-8 border-t border-slate-100 grid md:grid-cols-2 gap-8">
                       <div className="space-y-4">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                             <Check size={14} className="text-green-500" /> Điểm mạnh nổi bật
                          </p>
                          <div className="space-y-2">
                             {videoData.aiAnalysis?.strengthsWeaknesses?.strengths?.map((s, i) => (
                               <div key={i} className="text-xs font-bold text-green-700 bg-green-50 px-3 py-2 rounded-xl border border-green-100">
                                 {s.point}
                               </div>
                             ))}
                          </div>
                       </div>
                       <div className="space-y-4">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                             <AlertTriangle size={14} className="text-amber-500" /> Vấn đề cần lưu ý
                          </p>
                          <div className="space-y-2">
                            {videoData.aiAnalysis?.strengthsWeaknesses?.weaknesses?.map((w, i) => (
                               <div key={i} className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-2 rounded-xl border border-amber-100">
                                 {w.point}
                               </div>
                             ))}
                          </div>
                       </div>
                    </div>
                  </Card>
                </div>

                {/* AI Recognition & Final Verdict */}
                <div className="grid md:grid-cols-2 gap-8">
                   {/* AI Detection */}
                   {videoData.aiAnalysis?.isAiGenerated && (
                      <Card className={`p-6 border-l-4 ${videoData.aiAnalysis.isAiGenerated.isAi ? 'border-l-amber-500 bg-amber-50/20' : 'border-l-emerald-500 bg-emerald-50/20'} flex flex-col justify-center`}>
                        <div className="flex items-center gap-4 mb-4">
                           <div className={`p-3 rounded-2xl ${videoData.aiAnalysis.isAiGenerated.isAi ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                              <Cpu size={24} />
                           </div>
                           <div>
                              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-0.5">Xác thực nguồn gốc</p>
                              <h4 className="text-lg font-black text-slate-900">
                                {videoData.aiAnalysis.isAiGenerated.isAi ? 'Nội dung sản xuất công nghiệp / có sự can thiệp của AI' : 'Khả năng cao do Người thật tạo ra'}
                              </h4>
                           </div>
                        </div>
                        <p className="text-sm font-medium text-slate-600 leading-relaxed italic px-4 border-l-2 border-slate-200">
                          "{videoData.aiAnalysis.isAiGenerated.reasoning}"
                        </p>
                      </Card>
                   )}

                   {/* Quick Conclusion */}
                   <Card className="p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white relative overflow-hidden flex flex-col justify-center">
                      <div className="absolute top-0 right-0 p-8 opacity-10">
                         <Sparkles size={80} />
                      </div>
                      <div className="relative z-10">
                         <p className="text-[10px] font-black text-indigo-300 uppercase tracking-[0.2em] mb-3">Kết luận cuối cùng</p>
                         <p className="text-lg font-black leading-tight mb-4">{videoData.aiAnalysis?.conclusionSummary?.finalVerdict}</p>
                         <div className="flex gap-3">
                           <div className="px-3 py-1 bg-white/10 rounded-lg text-[10px] font-bold border border-white/10">
                             {videoData.aiAnalysis?.conclusionSummary?.currentStatus}
                           </div>
                           <div className="px-3 py-1 bg-amber-500/20 rounded-lg text-[10px] font-bold border border-amber-500/20 text-amber-500">
                             Hạn chế: {videoData.aiAnalysis?.conclusionSummary?.biggestWeakness}
                           </div>
                         </div>
                      </div>
                   </Card>
                </div>

              </div>
            )}

            {/* Guide Section Toggle */}
            <div className="flex justify-center pt-20 mt-12 border-t border-slate-100">
              <button 
                onClick={() => setShowGuide(!showGuide)}
                className="flex items-center gap-3 px-6 py-3 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border border-slate-200 cursor-pointer active:scale-95 shadow-sm"
              >
                <Info size={18} />
                {showGuide ? "Ẩn cách dùng & Tính năng chính" : "Xem cách dùng & Tính năng chính"}
                <ChevronDown size={18} className={`transition-transform duration-300 ${showGuide ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {showGuide && (
              <div className="pt-12 grid md:grid-cols-2 gap-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="space-y-8">
                  <SectionTitle icon={Info}>QUY TRÌNH PHÂN TÍCH</SectionTitle>
                  <div className="space-y-6">
                    {[
                      "Nhập link Video hoặc link Kênh YouTube để hệ thống tự động quét dữ liệu.",
                      "Hệ thống bóc tách siêu dữ liệu (Tags, Tiêu đề, Mô tả) và thông số tương tác.",
                      "AI phân tích chuyên sâu Nội dung, Phong cách và các yếu tố tối ưu SEO.",
                      "Đánh giá ưu/nhược điểm, nhận định nguồn gốc và đưa ra hướng cải thiện.",
                      "Xuất báo cáo văn bản (.TXT) và lưu lịch sử phân tích vào thư viện dự án."
                    ].map((step, i) => (
                      <div key={i} className="flex gap-4 group">
                        <div className="shrink-0 w-8 h-8 bg-sky-50 text-sky-600 border border-sky-100 rounded-xl flex items-center justify-center font-black text-xs group-hover:bg-sky-600 group-hover:text-white transition-all shadow-sm">
                          {i + 1}
                        </div>
                        <p className="text-slate-600 font-bold text-base leading-relaxed pt-1">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-8">
                  <SectionTitle icon={Wrench}>CÔNG CỤ NÒNG CỐT</SectionTitle>
                  
                  <div className="space-y-5 relative">
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-sky-500/5 blur-3xl rounded-full pointer-events-none" />
                    <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-2 border-b border-slate-100 pb-4">
                      Giải pháp phân tích đột phá cho nhà sáng tạo
                    </p>
                    
                    <div className="p-5 bg-sky-50/50 rounded-2xl border border-sky-100/50 transition-all">
                      <h5 className="text-sm font-black text-sky-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <Video size={18} /> Kiểm tra Video
                      </h5>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        Phân tích sâu SEO, thẩm định nguồn gốc nội dung và tối ưu hóa các yếu tố quan trọng để tăng tỷ lệ giữ chân người xem thực tế.
                      </p>
                    </div>

                    <div className="p-5 bg-amber-50/50 rounded-2xl border border-amber-100/50 transition-all">
                      <h5 className="text-sm font-black text-amber-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <Search size={18} /> Phân tích Link Kênh
                      </h5>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        Nghiên cứu ngách nội dung, đánh giá độ cạnh tranh và nhận diện thương hiệu để xây dựng bộ khung phát triển kênh.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>



      {/* Library Sidebar / Overlay */}
      <AnimatePresence>
        {isLibraryOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsLibraryOpen(false)}
            className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-sm flex justify-end"
          >
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl bg-slate-50 h-full shadow-2xl flex flex-col"
            >
              <div className="h-20 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="bg-red-50 p-2 rounded-lg text-red-600 border border-red-100">
                    <Library size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-900">Thư viện dự án của bạn</h2>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Đã lưu trữ {library.length} phân tích</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsLibraryOpen(false)}
                  className="p-3 bg-slate-100 text-slate-500 font-black rounded-xl hover:bg-red-50 hover:text-red-500 transition-all border border-slate-200 cursor-pointer active:scale-90"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                {/* Search & Stats */}
                <div className="flex flex-col md:flex-row gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <div className="flex-1 relative">
                    <div className="absolute inset-y-0 left-4 flex items-center text-slate-400">
                      <Search size={18} />
                    </div>
                    <input 
                      type="text" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm theo Tiêu đề, Kênh, Tags..."
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-red-500 text-sm font-bold shadow-inner"
                    />
                  </div>
                  <div className="flex gap-2">
                    <select 
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="px-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-red-500 text-sm font-black text-slate-700 min-w-[180px] cursor-pointer shadow-inner"
                    >
                      <option value="all">Tất cả Category</option>
                      {Object.entries(CATEGORY_MAP).map(([id, info]) => (
                        <option key={id} value={id}>{info.en} / {info.vi}</option>
                      ))}
                    </select>
                    <button onClick={clearLibrary} className="p-3 bg-amber-50 text-amber-600 rounded-xl hover:bg-amber-100 border border-amber-100 transition-all cursor-pointer active:scale-90" title="Xóa toàn bộ"><Trash2 size={20} /></button>
                  </div>
                </div>

                {filteredLibrary.length > 0 ? (
                  <div className="grid gap-8">
                    {filteredLibrary.map((item) => (
                      <div key={item.id + item.checkedAt}>
                        <Card className={`border-2 border-transparent transition-all group shadow-md hover:shadow-xl bg-white p-1 ${item.type === 'video' ? 'hover:border-red-100' : 'hover:border-amber-100'}`}>
                        <div className="p-6 md:p-8">
                          {/* Top Row */}
                          <div className="flex flex-col md:flex-row gap-8 mb-8">
                            <div className="md:w-72 shrink-0 space-y-3">
                              <div className="relative group/thumb overflow-hidden rounded-2xl shadow-lg border border-slate-200 aspect-video">
                                <img 
                                  src={item.thumbnails.high?.url || item.thumbnails.default?.url} 
                                  className={`w-full h-full object-cover transition-transform group-hover/thumb:scale-105 ${item.type === 'channel' ? 'rounded-full scale-90' : ''}`} 
                                  referrerPolicy="no-referrer" 
                                />
                                <div className={`absolute top-3 left-3 px-3 py-1 text-[10px] font-black rounded-lg shadow-lg z-10 border ${item.type === 'video' ? 'bg-red-600 text-white border-red-500' : 'bg-amber-500 text-white border-amber-400'}`}>
                                  {item.type === 'video' ? 'VIDEO' : 'KÊNH'}
                                </div>
                                {item.type === 'video' && item.categoryId && (
                                  <div className="absolute top-3 right-3 px-3 py-1 bg-white/90 backdrop-blur-sm text-slate-700 border border-slate-200 text-[10px] font-black rounded-lg shadow-lg z-10">MÃ: {item.categoryId}</div>
                                )}
                              </div>
                              <div className="flex gap-2">
                                <button 
                                  onClick={() => window.open(item.type === 'video' ? `https://youtube.com/watch?v=${item.id}` : `https://youtube.com/channel/${item.id}`, '_blank')}
                                  className="flex-1 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[9px] font-black uppercase tracking-wider rounded-lg border border-slate-200 flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
                                >
                                  <Eye size={12} /> Xem YouTube
                                </button>
                                {item.type === 'video' && (
                                  <button 
                                    onClick={() => {
                                      const url = item.thumbnails.maxres?.url || item.thumbnails.high?.url;
                                      if (url) downloadImage(url, `video-thumb-${item.id}.jpg`);
                                    }}
                                    className="flex-1 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-[9px] font-black uppercase tracking-wider rounded-lg border border-red-100 flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
                                  >
                                    <Download size={12} /> Thumbnail
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="flex-1">
                              <h4 className="text-xl font-black text-slate-900 leading-tight mb-2 line-clamp-2">
                                <a 
                                  href={item.type === 'video' ? `https://youtube.com/watch?v=${item.id}` : `https://youtube.com/channel/${item.id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:underline"
                                >
                                  {item.title}
                                </a>
                              </h4>
                              {item.type === 'video' ? (
                                <p className="text-sm font-black text-red-600 bg-red-50 inline-block px-3 py-1 rounded-lg mb-4">{item.categoryName} / {item.categoryVi}</p>
                              ) : (
                                <p className="text-sm font-black text-amber-600 bg-amber-50 inline-block px-3 py-1 rounded-lg mb-4">Phân tích Kênh YouTube</p>
                              )}
                              
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-1">
                                <div className="space-y-1">
                                  <p className="text-[10px] font-black text-slate-400 uppercase">{item.type === 'video' ? 'Kênh' : 'ID Kênh'}</p>
                                  <a 
                                    href={item.type === 'video' ? (item.channelCustomUrl ? `https://www.youtube.com/${item.channelCustomUrl}` : `https://www.youtube.com/channel/${item.channelId}`) : `https://www.youtube.com/channel/${item.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-bold text-blue-600 hover:underline break-words block"
                                  >
                                    {item.type === 'video' ? item.channelTitle : item.id}
                                  </a>
                                </div>
                                <div className="space-y-1">
                                  <p className="text-[10px] font-black text-slate-400 uppercase">{item.type === 'video' ? 'Ngày đăng' : 'Ngày tạo'}</p>
                                  <p className="text-xs font-bold text-slate-800">
                                    {formatDate(
                                      item.publishedAt, 
                                      getTimeZoneByCountry(item.type === 'video' ? item.channelCountry : item.brandingSettings?.channel?.country)
                                    )}
                                  </p>
                                </div>
                                <div className="space-y-1">
                                  <p className="text-[10px] font-black text-slate-400 uppercase">{item.type === 'video' ? 'Lượt xem' : 'Người đăng ký'}</p>
                                  <p className="text-xs font-bold text-slate-800">{formatNumber(item.type === 'video' ? item.statistics.viewCount : item.statistics.subscriberCount)}</p>
                                </div>
                                <div className="space-y-1">
                                  <p className="text-[10px] font-black text-slate-400 uppercase">{item.type === 'video' ? 'Thời lượng' : 'Tổng lượt xem'}</p>
                                  <p className="text-xs font-bold text-slate-800">{item.type === 'video' ? formatDuration(item.duration) : formatNumber(item.statistics.viewCount)}</p>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Details Row */}
                          <div className="grid md:grid-cols-2 gap-8 border-t border-slate-100 pt-8 mt-4">
                            <div className="space-y-6">
                              <div>
                                <h5 className={`text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-2 ${item.type === 'video' ? 'text-red-600' : 'text-amber-600'}`}>
                                  <Target size={12} /> {item.type === 'video' ? 'Phân tích Niche' : 'Phân tích Link Kênh'}
                                </h5>
                                <div className={`p-5 rounded-2xl border space-y-2 ${item.type === 'video' ? 'bg-red-50/50 border-red-100' : 'bg-amber-50/50 border-amber-100'}`}>
                                  {item.type === 'video' ? (
                                    <>
                                      <p className="text-sm"><span className="font-black text-slate-800">Nội dung:</span> {item.aiAnalysis?.contentOverview?.focus}</p>
                                      <p className="text-sm"><span className="font-black text-slate-800">Dạng:</span> {item.aiAnalysis?.contentOverview?.type}</p>
                                      <p className="text-xs text-slate-600 italic font-medium leading-relaxed">"{item.aiAnalysis?.conclusionSummary?.finalVerdict}"</p>
                                    </>
                                  ) : (
                                    <>
                                      <p className="text-sm"><span className="font-black text-slate-800">Chủ đề:</span> {item.aiAnalysis?.overview?.niche}</p>
                                      <p className="text-sm"><span className="font-black text-slate-800">Kiếm tiền:</span> {item.aiAnalysis?.monetization?.probability} ({item.aiAnalysis?.monetization?.estimatedRPM})</p>
                                      <div className="pt-2 grid grid-cols-1 gap-2">
                                        <div className="flex gap-2">
                                          <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                                          <p className="text-[11px] text-slate-600 font-medium leading-relaxed"><span className="font-black text-slate-800">Tối ưu dần:</span> {item.aiAnalysis?.improvement?.optimizeLater}</p>
                                        </div>
                                        <div className="flex gap-2">
                                          <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                                          <p className="text-[11px] text-slate-600 font-medium leading-relaxed"><span className="font-black text-slate-800">Kỹ thuật:</span> {item.aiAnalysis?.titleFeedback?.analysis}</p>
                                        </div>
                                      </div>
                                    </>
                                  )}
                                </div>
                              </div>
                              {item.type === 'video' && item.tags && item.tags.length > 0 && (
                                <div>
                                  <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <FileText size={12} /> Tags Đã dùng
                                  </h5>
                                  <div className="text-[11px] font-bold text-slate-500 whitespace-pre-wrap break-words leading-relaxed line-clamp-3">
                                    {item.tags.join(', ')}
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="space-y-6">
                              <div>
                                <h5 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                                  <Zap size={12} /> {item.type === 'video' ? 'Đề xuất SEO' : 'Lý do & Nhận định'}
                                </h5>
                                <div className="p-5 bg-slate-50 text-slate-700 rounded-2xl space-y-3 shadow-md border border-slate-200">
                                  {item.type === 'video' ? (
                                    <>
                                      <div>
                                        <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Tiêu đề Gợi ý</p>
                                        <p className="text-sm font-black text-slate-900 leading-tight line-clamp-2">{item.seoSuggestions?.titles[0]}</p>
                                      </div>
                                      <div>
                                        <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Hashtags</p>
                                        <p className="text-indigo-600 text-xs font-bold font-mono">{item.seoSuggestions?.hashtags.join(' ')}</p>
                                      </div>
                                    </>
                                  ) : (
                                    <div>
                                      <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Cơ sở đánh giá</p>
                                      <p className="text-xs font-bold text-slate-700 leading-relaxed line-clamp-4">{item.aiAnalysis?.monetization?.analysis}</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-slate-100">
                                <div className="flex gap-2">
                                  <button 
                                    onClick={() => { 
                                      if (item.type === 'video') {
                                        setVideoData(item);
                                        setActiveTab('checker');
                                      } else {
                                        setChannelData(item);
                                        setActiveTab('monetization');
                                      }
                                      setIsLibraryOpen(false); 
                                      window.scrollTo({ top: 0, behavior: 'smooth' }); 
                                    }}
                                    className={`flex-1 py-3 border rounded-xl text-xs font-black shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 ${item.type === 'video' ? 'bg-red-100 text-red-700 border-red-200 hover:bg-red-200' : 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200'}`}
                                  >
                                    <Eye size={14} /> Khôi phục dự án
                                  </button>
                                  {item.type === 'video' && (
                                    <button onClick={() => downloadTxt(item)} className="p-3 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 cursor-pointer active:scale-90" title="Tải TXT"><Download size={18} /></button>
                                  )}
                                  <button 
                                    onClick={() => setLibrary(prev => prev.filter(v => v.id !== item.id || v.checkedAt !== item.checkedAt))}
                                    className="p-3 bg-white text-indigo-500 rounded-xl hover:bg-indigo-50 border border-slate-200 shadow-sm cursor-pointer active:scale-90"
                                    title="Xóa dự án"
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                </div>
                                <div className="flex items-center justify-center gap-1.5 text-slate-400">
                                  <Clock size={12} />
                                  <span className="text-[10px] font-bold">Lưu lúc: {formatDate(item.checkedAt, 'Asia/Ho_Chi_Minh')}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        </Card>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-32 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
                    <div className="w-20 h-20 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Library size={40} />
                    </div>
                    <h3 className="text-xl font-black text-slate-400">Thư viện đang trống</h3>
                    <p className="text-slate-400 mt-2 font-medium">Bạn chưa lưu dự án phân tích nào.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll to top button */}
      <AnimatePresence>
        {showScrollTop && (
            <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 p-4 bg-indigo-600 text-white rounded-full shadow-2xl hover:bg-indigo-700 transition-all cursor-pointer z-[60] group active:scale-90"
            title="Lên đầu trang"
          >
            <ChevronUp size={24} className="group-hover:-translate-y-1 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
