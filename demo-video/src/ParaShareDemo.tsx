import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import durations from './durations.json';

const FONT =
  "'Nirmala UI', 'Vrinda', 'Noto Sans Bengali', 'Hind Siliguri', 'Segoe UI', sans-serif";

const SlideFrame: React.FC<{
  badge: string;
  title: string;
  subtitle?: string;
  accent?: string;
  children: React.ReactNode;
}> = ({ badge, title, subtitle, accent = '#059669', children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const opacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const translateY = interpolate(enter, [0, 1], [32, 0]);

  return (
    <AbsoluteFill
      style={{
        fontFamily: FONT,
        background: 'linear-gradient(135deg, #f8fafc 0%, #ecfdf5 55%, #eff6ff 100%)',
        padding: '64px 88px',
        color: '#0f172a',
        opacity,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 8,
          background: `linear-gradient(90deg, ${accent}, #0d9488, #2563eb)`,
        }}
      />

      <div
        style={{
          transform: `translateY(${translateY}px)`,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              backgroundColor: '#d1fae5',
              color: '#065f46',
              padding: '10px 22px',
              borderRadius: 999,
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            {badge}
          </span>
          <span style={{ fontSize: 24, fontWeight: 800, color: '#334155' }}>
            পাড়াশেয়ার · ParaShare
          </span>
        </div>

        <h1
          style={{
            fontSize: 56,
            fontWeight: 900,
            margin: '26px 0 10px',
            lineHeight: 1.18,
            color: '#0f172a',
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: 27, color: '#475569', margin: '0 0 32px', fontWeight: 500 }}>
            {subtitle}
          </p>
        )}

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {children}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Card: React.FC<{
  title: string;
  body: string;
  tag?: string;
  borderColor?: string;
  delay?: number;
}> = ({ title, body, tag, borderColor = '#cbd5e1', delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 16 } });
  const opacity = interpolate(frame - delay, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const y = interpolate(progress, [0, 1], [24, 0]);

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: 24,
        border: `2px solid ${borderColor}`,
        padding: '28px 30px',
        boxShadow: '0 14px 30px rgba(15, 23, 42, 0.06)',
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      {tag && (
        <div
          style={{
            display: 'inline-block',
            backgroundColor: '#ecfdf5',
            color: '#047857',
            fontSize: 18,
            fontWeight: 800,
            padding: '6px 14px',
            borderRadius: 999,
            marginBottom: 14,
          }}
        >
          {tag}
        </div>
      )}
      <div style={{ fontSize: 29, fontWeight: 800, color: '#0f172a', marginBottom: 10 }}>{title}</div>
      <div style={{ fontSize: 22, lineHeight: 1.55, color: '#475569', whiteSpace: 'pre-line' }}>
        {body}
      </div>
    </div>
  );
};

const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill
      style={{
        fontFamily: FONT,
        background: 'linear-gradient(135deg, #064e3b 0%, #0f766e 50%, #1e3a8a 100%)',
        color: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 80,
        textAlign: 'center',
      }}
    >
      <div style={{ transform: `scale(${scale})`, maxWidth: 1450 }}>
        <div
          style={{
            display: 'inline-block',
            backgroundColor: 'rgba(255,255,255,0.16)',
            padding: '12px 26px',
            borderRadius: 999,
            fontSize: 24,
            fontWeight: 800,
            marginBottom: 32,
          }}
        >
          TechArenaX Vibe Coding Challenge · সিজন ০১
        </div>
        <h1 style={{ fontSize: 98, fontWeight: 900, margin: 0 }}>
          পাড়াশেয়ার · ParaShare
        </h1>
        <p style={{ fontSize: 38, fontWeight: 600, color: '#d1fae5', margin: '24px 0 42px' }}>
          ধার করুন, মেরামত করুন, অপচয় কমান — প্রতিবেশীদের সাথে একসাথে
        </p>
        <div style={{ display: 'flex', gap: 18, justifyContent: 'center', flexWrap: 'wrap' }}>
          {[
            'থিম ০২: Connect Communities',
            'নাগরিক ও স্থানীয় সমাধান',
            'পরিবেশ ও দায়িত্বশীল জীবনযাপন',
            'কমিউনিটি সহযোগিতা',
          ].map((label) => (
            <span
              key={label}
              style={{
                backgroundColor: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: 16,
                padding: '12px 22px',
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ProblemUsersScene: React.FC = () => (
  <SlideFrame
    badge="০১ · সমস্যা ও টার্গেট ইউজার"
    title="পাড়াশেয়ার কেন তৈরি করা হয়েছে?"
    subtitle="শহরের প্রতিবেশীদের মধ্যে অপ্রয়োজনীয় কেনাকাটা ও বিশ্বাসের অভাব দূর করার সমাধান"
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30 }}>
      <Card
        tag="মূল সমস্যা"
        title="একদিনের প্রয়োজনে বাড়তি খরচ"
        body="ড্রিল মেশিন, গ্লুকোমিটার, ল্যাডার বা ফোল্ডিং চেয়ার শুধু এক-দুই দিনের জন্য কিনতে হয়—যাতে টাকা ও পরিবেশ দুটোরই অপচয় হয়।"
        borderColor="#fca5a5"
        delay={6}
      />
      <Card
        tag="নিরাপত্তা সংকট"
        title="জিনিস নষ্ট বা হারানোর ভয়"
        body="সঠিক পরিচয় যাচাই, ফেরতের সময়সীমা এবং জামানতের নিশ্চয়তা না থাকায় প্রতিবেশীরা দামি জিনিস ধার দিতে দ্বিধা করেন।"
        borderColor="#fcd34d"
        delay={14}
      />
      <Card
        tag="টার্গেট ইউজার"
        title="পাড়া ও অ্যাপার্টমেন্টের বাসিন্দা"
        body="ঢাকার বিভিন্ন এলাকার (ধানমন্ডি, মিরপুর, উত্তরা, যাত্রাবাড়ী) ভেরিফায়েড প্রতিবেশীরা নিরাপদে জিনিস ধার ও শেয়ার করতে পারবেন।"
        borderColor="#6ee7b7"
        delay={22}
      />
      <Card
        tag="স্থানীয় ইকোসিস্টেম"
        title="যাচাইকৃত মিস্ত্রি ও অ্যাডমিন"
        body="রিপেয়ার হাবের মাধ্যমে এলাকার ইলেকট্রিশিয়ান ও মেকানিক বুকিং এবং কমিউনিটি অ্যাডমিনের মাধ্যমে বিরোধ নিষ্পত্তি।"
        borderColor="#93c5fd"
        delay={30}
      />
    </div>
  </SlideFrame>
);

const AntiTheftScene: React.FC = () => (
  <SlideFrame
    badge="০২ · অ্যান্টি-থেফট সুরক্ষা ও ট্রাস্ট টিয়ার"
    title="৩-টিয়ার ট্রাস্ট সিস্টেম ও ৪-ডিজিট হ্যান্ডওভার OTP"
    subtitle="প্রতিটি প্রতিবেশী এনআইডি (NID) ও ফোন OTP দিয়ে ভেরিফায়েড"
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 26 }}>
      <Card
        tag="টিয়ার ১ · নতুন প্রতিবেশী"
        title="সর্বোচ্চ সীমা ৳১,৫০০"
        body="১০/১৩/১৭ ডিজিটের এনআইডি ও ফোন OTP ভেরিফিকেশনের পর ছোট জিনিস ধার নেওয়া যায়। দামি জিনিস লক থাকে।"
        borderColor="#a7f3d0"
        delay={6}
      />
      <Card
        tag="টিয়ার ২ · অটো-আনলক"
        title="সর্বোচ্চ সীমা ৳১০,০০০"
        body="৩+ বার সময়মতো জিনিস ফেরত দিলে অটোমেটিক টিয়ার ২ আনলক হয় (অথবা অ্যাডমিন প্রোমোট করতে পারেন)।"
        borderColor="#93c5fd"
        delay={16}
      />
      <Card
        tag="টিয়ার ৩ · ট্রাস্ট স্কোর ৯০+"
        title="৳৫০,০০০+ ও জামানত ছাড়"
        body="নিয়মিত সময়মতো ফেরত ও শেয়ারিংয়ে স্কোর ৯০+ হলে বড় জিনিস ও জামানত ছাড় (Zero-Deposit) আনলক হয়।"
        borderColor="#c4b5fd"
        delay={26}
      />
    </div>
    <div
      style={{
        marginTop: 32,
        backgroundColor: '#065f46',
        color: '#ffffff',
        borderRadius: 20,
        padding: '22px 32px',
        fontSize: 24,
        fontWeight: 700,
        display: 'flex',
        justifyContent: 'space-between',
      }}
    >
      <span>✓ ৪-ডিজিট হ্যান্ডওভার OTP ও কন্ডিশন চেকলিস্ট</span>
      <span>✓ বুকড/ধার দেওয়া অবস্থায় বাটন লক</span>
      <span>✓ নিরাপদ ফেরতে জামানত ফেরত</span>
    </div>
  </SlideFrame>
);

const FeaturesScene: React.FC = () => (
  <SlideFrame
    badge="০৩ · মূল ফিচারসমূহ"
    title="সম্পূর্ণ প্রতিবেশী শেয়ারিং অভিজ্ঞতা"
    subtitle="ডেডিকেটেড /amar-panel, ছবি ও এডিটসহ প্রয়োজন বোর্ড এবং রিপেয়ার হাব"
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
      <Card
        tag="/amar-panel"
        title="আমার প্যানেল ও ডিপ-লিংক ভিউ"
        body="ধারের অনুরোধ অনুমোদন, OTP যাচাই, নিজের ধার নেওয়া জিনিস দেখা এবং 'পেজে দেখুন' দিয়ে সরাসরি কার্ডে যাওয়া যায়।"
        borderColor="#6ee7b7"
        delay={6}
      />
      <Card
        tag="প্রয়োজন বোর্ড"
        title="পোস্ট, ছবি আপলোড ও এডিট"
        body="জরুরি প্রয়োজন রেফারেন্স ছবিসহ পোস্ট করা যায়, পরবর্তীতে এডিট করা যায় এবং প্রতিবেশীরা 'আমি দিতে পারব' জানাতে পারেন।"
        borderColor="#5eead4"
        delay={14}
      />
      <Card
        tag="রিপেয়ার হাব"
        title="এলাকার যাচাইকৃত মিস্ত্রি বুকিং"
        body="নষ্ট জিনিস না ফেলে কাছাকাছি মিস্ত্রি বুক করুন; প্রতিটি ইউজারের বুকিং হিস্ট্রি শুধু তার নিজের কাছেই প্রাইভেট থাকে।"
        borderColor="#a5b4fc"
        delay={22}
      />
      <Card
        tag="পরিবেশ প্রভাব ও ভাষা"
        title="CO2 সাশ্রয়, বাংলা ও ডার্ক মোড"
        body="কত কেজি CO2 ও টাকা সাশ্রয় হলো তার হিসাব, সম্পূর্ণ বাংলা/ইংরেজি ট্রান্সলেশন ও ডার্ক মোড সাপোর্ট।"
        borderColor="#fde68a"
        delay={30}
      />
    </div>
  </SlideFrame>
);

const TransparencyScene: React.FC = () => (
  <SlideFrame
    badge="০৪ · ফিচার স্বচ্ছতা (Rulebook Section 05 & 09)"
    title="কোন ফিচারগুলো সচল এবং কোনগুলো ডেমো/পরিকল্পিত"
    subtitle="প্রতিযোগিতার নিয়ম অনুযায়ী সৎ ও স্বচ্ছ উপস্থাপনা"
    accent="#2563eb"
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
      <Card
        tag="সম্পূর্ণ সচল (WORKING)"
        title="এন্ড-টু-এন্ড ওয়েব অ্যাপ্লিকেশন"
        body={`• রেজিস্ট্রেশন, পাসওয়ার্ড, লগইন ও /amar-panel রিডাইরেক্ট
• ধার ও শেয়ার, এলাকা সার্চ এবং টিয়ার লক সিস্টেম
• ৪-ডিজিট OTP হ্যান্ডওভার, ফেরত ও অটো টিয়ার আপগ্রেড
• প্রয়োজন বোর্ড (ছবি + এডিট) ও রিপেয়ার হাব
• অ্যাডমিন প্যানেল, বাংলা/ইংরেজি ও ডার্ক মোড`}
        borderColor="#34d399"
        delay={8}
      />
      <Card
        tag="ডেমো মোড / পরিকল্পিত"
        title="এক্সটার্নাল ইন্টিগ্রেশন ও রোডম্যাপ"
        body={`• "স্মার্ট টুল ম্যাচ" বাটনটি এখন 'শীঘ্রই আসছে' (Coming Soon)
• Firebase Spark প্ল্যানে ফোন OTP ডেমো SMS মোডে চলে (আসল SMS-এর জন্য Blaze প্ল্যান প্রয়োজন)
• Notion সিঙ্ক (/api/notion) ও SMS গেটওয়ে (/api/notify) এনভায়রনমেন্ট টোকেন ছাড়া লোকাল ডেমো মোডে চলে`}
        borderColor="#fbbf24"
        delay={18}
      />
    </div>
  </SlideFrame>
);

const ClosingScene: React.FC = () => (
  <AbsoluteFill
    style={{
      fontFamily: FONT,
      background: 'linear-gradient(135deg, #0f172a 0%, #064e3b 60%, #0f766e 100%)',
      color: '#ffffff',
      padding: '80px 100px',
      justifyContent: 'center',
    }}
  >
    <div style={{ maxWidth: 1600 }}>
      <span
        style={{
          backgroundColor: 'rgba(16, 185, 129, 0.25)',
          color: '#a7f3d0',
          padding: '10px 22px',
          borderRadius: 999,
          fontSize: 22,
          fontWeight: 800,
        }}
      >
        মূল্যায়নের জন্য প্রস্তুত · থিম ০২: Connect Communities
      </span>
      <h1 style={{ fontSize: 68, fontWeight: 900, margin: '28px 0 36px' }}>
        পাড়াশেয়ার এখনই লাইভ টেস্ট করুন
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
        <div style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 22, padding: 30 }}>
          <div style={{ fontSize: 22, color: '#6ee7b7', fontWeight: 800, marginBottom: 10 }}>
            লাইভ ওয়েব অ্যাপ ও গিটহাব রিপো
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>
            https://parashare.vercel.app
          </div>
          <div style={{ fontSize: 24, color: '#cbd5e1' }}>
            github.com/emaduddin23/parashare
          </div>
        </div>

        <div style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 22, padding: 30 }}>
          <div style={{ fontSize: 22, color: '#6ee7b7', fontWeight: 800, marginBottom: 10 }}>
            ডেমো লগইন তথ্য (জাজদের জন্য)
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
            প্রতিবেশী: +880 1711-000111 · পাসওয়ার্ড: demo1234
          </div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>
            অ্যাডমিন: +880 1819-000222 · পাসওয়ার্ড: demo1234
          </div>
        </div>
      </div>
    </div>
  </AbsoluteFill>
);

export const ParaShareDemo: React.FC = () => {
  const s1 = 0;
  const s2 = s1 + durations.scene1;
  const s3 = s2 + durations.scene2;
  const s4 = s3 + durations.scene3;
  const s5 = s4 + durations.scene4;
  const s6 = s5 + durations.scene5;

  return (
    <AbsoluteFill>
      <Sequence from={s1} durationInFrames={durations.scene1}>
        <IntroScene />
        <Audio src={staticFile('audio/scene1.mp3')} />
      </Sequence>
      <Sequence from={s2} durationInFrames={durations.scene2}>
        <ProblemUsersScene />
        <Audio src={staticFile('audio/scene2.mp3')} />
      </Sequence>
      <Sequence from={s3} durationInFrames={durations.scene3}>
        <AntiTheftScene />
        <Audio src={staticFile('audio/scene3.mp3')} />
      </Sequence>
      <Sequence from={s4} durationInFrames={durations.scene4}>
        <FeaturesScene />
        <Audio src={staticFile('audio/scene4.mp3')} />
      </Sequence>
      <Sequence from={s5} durationInFrames={durations.scene5}>
        <TransparencyScene />
        <Audio src={staticFile('audio/scene5.mp3')} />
      </Sequence>
      <Sequence from={s6} durationInFrames={durations.scene6}>
        <ClosingScene />
        <Audio src={staticFile('audio/scene6.mp3')} />
      </Sequence>
    </AbsoluteFill>
  );
};
