const COLORS = {
  'KIA':  { bg: '#C8102E', text: '#fff' },
  'LG':   { bg: '#C30034', text: '#fff' },
  '삼성': { bg: '#1A5BB5', text: '#fff' },
  '두산': { bg: '#1B2B5B', text: '#fff' },
  '롯데': { bg: '#00AADC', text: '#fff' },
  'SSG':  { bg: '#CE0E2D', text: '#fff' },
  'NC':   { bg: '#004B6E', text: '#fff' },
  '한화': { bg: '#FF6600', text: '#fff' },
  '키움': { bg: '#820024', text: '#fff' },
  'KT':   { bg: '#1A1A1A', text: '#fff' },
};

const DEFAULT = { bg: '#0d6efd', text: '#fff' };

export function getTeamColor(shortName) {
  return COLORS[shortName] || DEFAULT;
}
