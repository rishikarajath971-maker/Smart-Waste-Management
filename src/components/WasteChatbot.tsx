import { useState } from 'react';
import { MessageCircle, X, Send, ArrowRight } from 'lucide-react';
import { HOUSEHOLD_WASTE_ITEMS } from '../data/segregationData';

interface WasteChatbotProps {
  onNavigateTab: (tab: 'complaints' | 'services' | 'help') => void;
}

interface ChatMsg {
  sender: 'bot' | 'user';
  text: string;
  showNavLinks?: boolean;
}

const BIN_RULES: { keywords: string[]; answer: string }[] = [
  {
    keywords: ['wet', 'organic', 'compost', 'garden', 'kitchen'],
    answer:
      'Wet Waste Bin (Green / Organic): Cooked food, rice, roti, vegetable/fruit peels, tea leaves, coffee grounds, eggshells, bones, pooja flowers, and garden trimmings.',
  },
  {
    keywords: ['dry', 'plastic', 'paper', 'cardboard', 'glass', 'metal', 'recycl'],
    answer:
      'Dry Waste Bin (Blue / Recyclable): Rinsed milk packets, PET bottles, food delivery tubs, chips/biscuit wrappers, Tetra Paks, cardboard boxes, newspapers, foil, and glass jars.',
  },
  {
    keywords: ['hazardous', 'e-waste', 'ewaste', 'chemical', 'toxic'],
    answer:
      'Domestic Hazardous / E-Waste (Separate Bag): Batteries, power banks, chargers, cables, CFL/LED bulbs, paint cans, mosquito refills, aerosol cans, and toilet cleaner bottles.',
  },
  {
    keywords: ['biomedical', 'sanitary', 'medical', 'sharp'],
    answer:
      'Sanitary / Biomedical Waste (Marked Paper Wrap): Sanitary pads, diapers, used masks, bandages, syringes/needles (in a hard bottle), razor blades, and expired medicines.',
  },
];

const QUICK_ITEMS = [
  'Milk packet',
  'Pizza box',
  'Coconut shell',
  'Chips wrapper',
  'Battery',
  'Expired medicine',
];

export function WasteChatbot({ onNavigateTab }: WasteChatbotProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      sender: 'bot',
      text: 'Hi! Ask me which bin any household item goes into (e.g., milk packet, pizza box, coconut shell, foil, diaper, battery, or expired medicine).',
    },
  ]);

  const replyToQuery = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const lower = trimmed.toLowerCase();
    const itemMatches = HOUSEHOLD_WASTE_ITEMS.filter(
      (entry) =>
        entry.item.toLowerCase().includes(lower) ||
        entry.keywords.some((kw) => lower.includes(kw))
    );

    const ruleMatch = BIN_RULES.find((rule) =>
      rule.keywords.some((kw) => lower.includes(kw))
    );

    const isWasteQuery =
      itemMatches.length > 0 ||
      Boolean(ruleMatch) ||
      lower.includes('bin') ||
      lower.includes('waste') ||
      lower.includes('segregat') ||
      lower.includes('garbage') ||
      lower.includes('trash') ||
      lower.includes('throw') ||
      lower.includes('dispose');

    let reply: ChatMsg;
    if (itemMatches.length > 0) {
      const top = itemMatches.slice(0, 2);
      const formatted = top
        .map((m) => `${m.item} -> ${m.bin}. Tip: ${m.tip}`)
        .join(' | ');
      reply = { sender: 'bot', text: formatted };
    } else if (ruleMatch) {
      reply = { sender: 'bot', text: ruleMatch.answer };
    } else if (isWasteQuery) {
      reply = {
        sender: 'bot',
        text: 'General rule: Wet (food/peels/flowers) -> Green bin; Dry (rinsed plastic/paper/glass/metal) -> Blue bin; Hazardous/E-waste (batteries/bulbs/chemicals) -> Separate bag; Sanitary/Medical (pads/diapers/medicines) -> Marked paper wrap.',
      };
    } else {
      reply = {
        sender: 'bot',
        text: 'I can only help with household waste segregation and which bin items go into. Would you like help going to Complaints, Bookings, or Website Help?',
        showNavLinks: true,
      };
    }

    setMessages((prev) => [...prev, { sender: 'user', text: trimmed }, reply]);
    setInput('');
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    replyToQuery(input);
  };

  return (
    <div style={{ position: 'fixed', bottom: '1.25rem', right: '1.25rem', zIndex: 800 }}>
      {!open ? (
        <button
          className="btn btn-primary"
          style={{ borderRadius: '999px', padding: '0.8rem 1.1rem', boxShadow: '0 6px 18px rgba(0,0,0,0.2)' }}
          onClick={() => setOpen(true)}
        >
          <MessageCircle size={18} /> Bin Helper Bot
        </button>
      ) : (
        <div className="card" style={{ width: '360px', maxWidth: '92vw', boxShadow: '0 10px 28px rgba(0,0,0,0.25)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <strong>Waste Bin Chatbot</strong>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text)', cursor: 'pointer' }}>
              <X size={18} />
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.6rem' }}>
            {QUICK_ITEMS.map((item) => (
              <button
                key={item}
                type="button"
                className="btn btn-outline"
                style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}
                onClick={() => replyToQuery(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div style={{ maxHeight: '250px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.75rem' }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  padding: '0.55rem 0.7rem',
                  borderRadius: '8px',
                  fontSize: '0.84rem',
                  backgroundColor: m.sender === 'user' ? 'var(--primary)' : 'var(--bg-secondary)',
                  color: m.sender === 'user' ? '#121212' : 'var(--text)',
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '92%',
                }}
              >
                <div>{m.text}</div>
                {m.showNavLinks && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.5rem' }}>
                    <button
                      className="btn btn-primary"
                      style={{ padding: '0.3rem 0.55rem', fontSize: '0.78rem', justifyContent: 'space-between' }}
                      onClick={() => {
                        onNavigateTab('complaints');
                        setOpen(false);
                      }}
                    >
                      Go to Complaints <ArrowRight size={13} />
                    </button>
                    <button
                      className="btn btn-accent"
                      style={{ padding: '0.3rem 0.55rem', fontSize: '0.78rem', justifyContent: 'space-between' }}
                      onClick={() => {
                        onNavigateTab('services');
                        setOpen(false);
                      }}
                    >
                      Go to Bookings & Services <ArrowRight size={13} />
                    </button>
                    <button
                      className="btn btn-outline"
                      style={{ padding: '0.3rem 0.55rem', fontSize: '0.78rem', justifyContent: 'space-between' }}
                      onClick={() => {
                        onNavigateTab('help');
                        setOpen(false);
                      }}
                    >
                      Go to Website Help <ArrowRight size={13} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.4rem' }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask e.g. milk packet, foil, battery..."
              style={{ padding: '0.45rem 0.65rem', fontSize: '0.85rem' }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0.45rem 0.7rem' }}>
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
