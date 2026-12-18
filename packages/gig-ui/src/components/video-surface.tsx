import { Component } from "preact";
import { progressPct } from "../rules/progress-pct.js";
import type { VideoSurfaceProps } from "../types/video-surface-props.js";
import { attachVideoSource } from "../video/attach-video-source.js";

// A class so the source is attached once per url and survives progress re-renders of the player.
export class VideoSurface extends Component<VideoSurfaceProps> {
  private video: HTMLVideoElement | null = null;
  private detach: (() => void) | undefined;
  private isMounted = false;

  override componentDidMount() {
    this.isMounted = true;
    void this.start();
  }

  override shouldComponentUpdate(next: VideoSurfaceProps) {
    return next.url !== this.props.url;
  }

  override componentDidUpdate(previous: VideoSurfaceProps) {
    if (previous.url === this.props.url) return;
    this.stop();
    void this.start();
  }

  override componentWillUnmount() {
    this.isMounted = false;
    this.stop();
  }

  private async start() {
    const { url } = this.props;
    const video = this.video;
    if (!url || !video) {
      this.props.onFailed();
      return;
    }
    try {
      const detach = await attachVideoSource(video, url, this.props.loadHls, () => this.props.onFailed());
      if (!this.isMounted || this.props.url !== url) {
        detach();
        return;
      }
      this.detach = detach;
    } catch {
      if (this.isMounted) this.props.onFailed();
      return;
    }
    // Autoplay can be refused; then the user starts the video with the native controls.
    await video.play().catch(() => {
      video.controls = true;
    });
  }

  private stop() {
    this.detach?.();
    this.detach = undefined;
  }

  override render() {
    return (
      <video
        ref={(element) => {
          this.video = element;
        }}
        class="mt-video"
        poster={this.props.posterUrl}
        aria-label={this.props.label}
        playsInline
        preload="auto"
        onCanPlay={() => this.props.onReady()}
        onTimeUpdate={(event) =>
          this.props.onProgress(progressPct(event.currentTarget.currentTime, event.currentTarget.duration))
        }
        onEnded={() => this.props.onEnded()}
        onError={() => this.props.onFailed()}
      />
    );
  }
}
