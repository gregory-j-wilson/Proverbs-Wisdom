import Comments from './Comments.jsx';

// Community thread at the bottom of a chapter or category page.
export default function Discussion({ threadRef, title, intro, placeholder }) {
  return (
    <section className="discussion">
      <h2>{title}</h2>
      {intro && <p className="muted">{intro}</p>}
      <Comments
        verseRef={threadRef}
        placeholder={placeholder}
        emptyText="No one has started this conversation yet. Share what you’re learning."
      />
    </section>
  );
}
