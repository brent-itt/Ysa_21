import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { sendBirthdayMessage, supabaseReady } from './supabase';

function FriendsBackdrop() {
  return (
    <div className="friends-backdrop" aria-hidden="true">
      <span className="friend-orb friend-orb-one" />
      <span className="friend-orb friend-orb-two" />
      <span className="friend-orb friend-orb-three" />
      <i className="friend-sparkle sparkle-one">✦</i>
      <i className="friend-sparkle sparkle-two">♥</i>
      <i className="friend-sparkle sparkle-three">✧</i>
      <i className="friend-sparkle sparkle-four">✦</i>
      <i className="friend-sparkle sparkle-five">♡</i>
    </div>
  );
}

function UploadIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0L7.7 7.3M12 3l4.3 4.3M4 13.5v4.1A2.4 2.4 0 0 0 6.4 20h11.2a2.4 2.4 0 0 0 2.4-2.4v-4.1" /></svg>;
}

export function FriendsPage() {
  const pageRef = useRef(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [wish, setWish] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo('.friends-card > *', { opacity: 0, y: 20 }, {
        opacity: 1,
        y: 0,
        duration: 0.68,
        stagger: 0.09,
        ease: 'power3.out',
      });
    }, pageRef);
    return () => context.revert();
  }, [success]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const onFileChange = (event) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith('image/')) {
      setStatus({ type: 'error', message: 'Please choose an image file for the optional photo.' });
      event.target.value = '';
      return;
    }
    if (selectedFile.size > 8 * 1024 * 1024) {
      setStatus({ type: 'error', message: 'Please choose a photo smaller than 8 MB.' });
      event.target.value = '';
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setStatus({ type: '', message: '' });
  };

  const removeFile = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview('');
    setFile(null);
  };

  const submitMessage = async (event) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();
    const trimmedWish = wish.trim();
    if (!trimmedName || !trimmedMessage || !trimmedWish) {
      setStatus({ type: 'error', message: 'Please add your name, birthday message, and birthday wish.' });
      return;
    }

    setSubmitting(true);
    setStatus({ type: '', message: '' });
    try {
      await sendBirthdayMessage({ name: trimmedName, message: trimmedMessage, wish: trimmedWish, file });
      setSuccess(true);
    } catch (error) {
      setStatus({
        type: 'error',
        message: error?.message || 'Your message could not be delivered. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="friends-shell" ref={pageRef}>
      <FriendsBackdrop />
      {!success ? (
        <section className="friends-card glass-panel">
          <div className="friends-heading">
            <p className="eyebrow">a little note goes a long way</p>
            <h1>Leave a Birthday<br /><em>Message</em></h1>
            <p>Write a message and a special wish she can discover in her birthday jar.</p>
          </div>

          {!supabaseReady && (
            <div className="supabase-note"><span>✦</span> This form will deliver notes once the Supabase settings in <code>.env</code> are added.</div>
          )}

          <form className="message-form" onSubmit={submitMessage} noValidate>
            <label>
              <span>Your name <b>*</b></span>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="How should she know you?"
                maxLength="80"
                disabled={submitting}
              />
            </label>
            <label>
              <span>Your birthday message <b>*</b></span>
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Write from the heart..."
                rows="6"
                maxLength="1000"
                disabled={submitting}
              />
              <small>{message.length}/1000</small>
            </label>
            <label>
              <span>Your birthday wish <b>*</b></span>
              <textarea
                value={wish}
                onChange={(event) => setWish(event.target.value)}
                placeholder="What do you wish for her this year?"
                rows="4"
                maxLength="600"
                disabled={submitting}
              />
              <small>{wish.length}/600</small>
            </label>
            <div className="photo-field">
              <span className="field-label">Optional photo <em>optional</em></span>
              {!preview ? (
                <label className={`upload-drop ${submitting ? 'is-disabled' : ''}`}>
                  <input type="file" accept="image/*" onChange={onFileChange} disabled={submitting} />
                  <UploadIcon />
                  <b>Add a happy memory</b>
                  <small>JPG, PNG or WEBP · up to 8 MB</small>
                </label>
              ) : (
                <div className="image-preview">
                  <img src={preview} alt="Selected upload preview" />
                  <div><b>{file?.name}</b><small>Ready to send with your note</small></div>
                  <button type="button" onClick={removeFile} disabled={submitting} aria-label="Remove selected photo">×</button>
                </div>
              )}
            </div>
            {status.message && <p className={`form-status ${status.type}`}>{status.message}</p>}
            <button className="button button-primary submit-button" type="submit" disabled={submitting}>
              {submitting ? <><i className="button-spinner" /> Delivering your note...</> : <>Send with love <span>♥</span></>}
            </button>
            <p className="form-footnote">Your message will appear in her notes, and your wish can be picked from the little wish jar.</p>
          </form>
        </section>
      ) : (
        <section className="friends-card success-card glass-panel">
          <span className="success-stars">✦ ✧ ✦</span>
          <div className="success-heart">♥</div>
          <p className="eyebrow">message delivered</p>
          <h1>Thank <em>you!</em></h1>
          <p>Your birthday message has been safely delivered.</p>
          <p>She will read it on her birthday <span>♥</span></p>
        </section>
      )}
      <p className="friends-footer">made for a very loved birthday girl <span>♥</span></p>
    </main>
  );
}
