import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;
const messageCollection = 'birthday_messages';
const photoBucket = 'birthday-messages';

export const supabaseReady = Boolean(supabaseUrl && supabaseKey);

const supabase = supabaseReady ? createClient(supabaseUrl, supabaseKey) : null;

function createUploadPath(file) {
  const extension = file.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'image';
  const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `birthday-messages/${id}.${extension}`;
}

export function subscribeToBirthdayMessages(onChange, onError) {
  if (!supabase) {
    onChange([]);
    return () => {};
  }

  let cancelled = false;
  const loadMessages = async () => {
    const { data, error } = await supabase
      .from(messageCollection)
      .select('*')
      .order('created_at', { ascending: false });

    if (cancelled) return;
    if (error) {
      onError?.(error);
      return;
    }
    onChange(data || []);
  };

  loadMessages();
  const channel = supabase
    .channel(`birthday-message-changes-${globalThis.crypto?.randomUUID?.() || Math.random()}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: messageCollection }, loadMessages)
    .subscribe((status) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onError?.(new Error('Live birthday messages could not be reached.'));
      }
    });

  return () => {
    cancelled = true;
    supabase.removeChannel(channel);
  };
}

export async function sendBirthdayMessage({ name, message, wish, file }) {
  if (!supabase) {
    throw new Error('Supabase is not configured yet. Add your VITE_SUPABASE settings to .env.');
  }

  let photoURL = '';
  let uploadPath = '';
  if (file) {
    uploadPath = createUploadPath(file);
    const { error: uploadError } = await supabase.storage
      .from(photoBucket)
      .upload(uploadPath, file, { cacheControl: '3600', contentType: file.type, upsert: false });

    if (uploadError) throw uploadError;
    photoURL = supabase.storage.from(photoBucket).getPublicUrl(uploadPath).data.publicUrl;
  }

  const { error } = await supabase.from(messageCollection).insert({
    name: name.trim(),
    message: message.trim(),
    wish: wish.trim(),
    photo_url: photoURL,
  });

  if (error) {
    if (uploadPath) await supabase.storage.from(photoBucket).remove([uploadPath]);
    throw error;
  }
}

export function formatMessageDate(timestamp) {
  if (!timestamp) return 'Just now';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return 'Just now';

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
