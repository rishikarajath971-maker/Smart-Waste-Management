import { useState } from 'react';
import { MessageCircle, X, Send, ArrowRight } from 'lucide-react';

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
    keywords: ['wet', 'food', 'peel', 'vegetable', 'fruit', 'leftover', 'tea', 'coffee', 'garden', 'flower', 'compost'],
    answer: 'Put this in the **Wet Waste Bin (Green / Organic)**—kitchen scraps, food leftovers, fruit/vegetable peels, and garden trimmings.',
  },
  {
    keywords: ['dry', 'plastic', 'paper', 'cardboard', 'glass', 'metal', 'can', 'bottle', 'wrapper', 'foil'],
    answer: 'Put this in the **Dry Waste Bin (Blue / Recyclable)**—clean paper, cardboard, plastics, glass bottles, and metal cans.',
  },
  {
    keywords: ['hazardous', 'battery', 'paint', 'chemical', 'bulb', 'cfl', 'tube', 'spray', 'pesticide', 'e-waste', 'charger'],
    answer: 'Keep this separate as **Domestic Hazardous / E-Waste** (do not mix with regular wet/dry bins) and hand it over during special collection or authorized drop-offs.',
  },
  {
    keywords: ['biomedical', 'syringe', 'needle', 'bandage', 'sanitary', 'diaper', 'mask', 'medicine', 'expired'],
    answer: 'Wrap securely in marked/newspaper pouch as **Sanitary / Biomedical Waste** so collectors stay safe—never mix loose into wet or dry bins.',
  },
];

export function WasteChatbot({ onNavigateTab }: WasteChatbotProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      sender: 'bot',
      text: 'Hi! Ask me which bin an item goes into (Wet, Dry, Hazardous, or Biomedical waste).',
    },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const lower = trimmed.toLowerCase();
    const matched = BIN_RULES.find((rule) => rule.keywords.some((kw) => lower.includes(kw)));
    const isWasteQuery =
      Boolean(matched) ||
      lower.includes('bin') ||
      lower.includes('waste') ||
      lower.includes('segregat') ||
      lower.includes('garbage') ||
      lower.includes('trash');

    let reply: ChatMsg;
    if (matched) {
      reply = { sender: 'bot', text: matched.answer };
    } else if (isWasteQuery) {
      reply = {
        sender: 'bot',
        text: 'For bin placement: Wet waste (food/garden) goes to Wet bin, Dry waste (paper/plastic/glass/metal) goes to Dry bin, batteries/chemicals go to Hazardous, and sanitary/medical items go to Biomedical/Sanitary.',
      };
    } else {
      reply = {
        sender: 'bot',
        text: 'I can only help with waste segregation and which bin items go into. Would you like help going to Complaints, Bookings, or Website Help?',
        showNavLinks: true,
      };
    }

    setMessages((prev) => [...prev, { sender: 'user', text: trimmed }, reply]);
    setInput('');
  };

  return (
    <div style={{ position: 'fixed', bottom: '1.25rem', right: '1.25rem', zIndex: 800 }}>
      {!open ? (
        <button className="btn btn-primary" style={{ borderRadius: '999px', padding: '0.8rem 1.1rem', boxShadow: '0 6px 18px rgba(0,0,0,0.2)' }} onClick={() => setOpen(true)}>
          <MessageCircle size={18} /> Bin Helper Bot
        </button>
      ) : (
        <div className="card" style={{ width: '340px', maxWidth: '92vw', boxShadow: '0 10px 28px rgba(0,0,0,0.25)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <strong>Waste Bin Chatbot</strong>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text)', cursor: 'pointer' }}>
              <X size={18} />
            </button>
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
                  maxWidth: '90%',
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
              placeholder="Ask about a waste item..."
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