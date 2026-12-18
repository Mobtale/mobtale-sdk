import { Component } from "preact";
import type { GigUiAppProps } from "../types/gig-ui-app-props.js";
import type { GigUiViewState } from "../types/gig-ui-view-state.js";
import { GigUiScreen } from "./gig-ui-screen.js";

// Re-renders the screen whenever the controller's state changes.
export class GigUiApp extends Component<GigUiAppProps, { view: GigUiViewState }> {
  private unsubscribe: (() => void) | undefined;

  constructor(props: GigUiAppProps) {
    super(props);
    this.state = { view: props.controller.getState() };
  }

  override componentDidMount() {
    this.unsubscribe = this.props.controller.subscribe((view) => this.setState({ view }));
    this.setState({ view: this.props.controller.getState() });
  }

  override componentWillUnmount() {
    this.unsubscribe?.();
  }

  override render() {
    return <GigUiScreen {...this.props} state={this.state.view} />;
  }
}
