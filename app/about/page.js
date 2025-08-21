export default function Page() {
  return (
    <main>
      <h1>About This Project</h1>
      <p>Name: Jozsef Balint</p>
      <p>Student number: S22464777</p>

      <h2>Video Demo</h2>
      <p>
        Below is a placeholder for the demo video. Replace the <code>src</code> with your own
        uploaded video file or YouTube link when ready.
      </p>

      <video
        width="640"
        height="360"
        controls
        style={{ border: "2px solid #888", borderRadius: "8px", maxWidth: "100%" }}
      >
        <source src="/demo.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </main>
  );
}
