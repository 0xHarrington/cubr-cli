import React, {Component} from 'react'
import blessed from 'blessed'
import reactBlessed from 'react-blessed'
import { generateScramble } from './scramble.js'
const { createBlessedRenderer } = reactBlessed;
const render = createBlessedRenderer(blessed);

/**
 * Stylesheet
 */
const stylesheet = {
  bordered: {
    border: {
      type: 'line'
    },
    style: {
      border: {
        fg: 'blue'
      }
    }
  }
};

/**
 * Top level component.
 */
export class Dashboard extends Component {
  constructor(props) {
    super(props);

    this.state = {
      scramble: "",
      foo: "Testing",
      times: [],
      isTiming: false,
      totalElapsedSeconds: 0,
      currentTime: 0
    }
    this.timer = 0;

    this.generateScramble = this.generateScramble.bind(this);
    this.handleSpacebar = this.handleSpacebar.bind(this);
    this.tick = this.tick.bind(this);
  }

  tick() {
    let totalElapsedSeconds = ((new Date().getTime() - this.state.currentTime) / 1000).toFixed(2);
    this.setState({totalElapsedSeconds})
  }

  generateScramble() {
    return generateScramble()
  }

  handleSpacebar() {
    // Stopping timer
    if (this.state.isTiming) {
      clearInterval(this.timer)
      this.setState(prevState => {
        return {
          times: [
            ...prevState.times,
            prevState.totalElapsedSeconds
          ],
          currentTime: prevState.totalElapsedSeconds
        }
      })
    }
    // Beginning timer
    else {
      this.setState({ 
        currentTime: new Date().getTime(),
        scramble: this.generateScramble()
      })
      this.timer = setInterval(this.tick.bind(this), 10);
    }
    this.setState(prevState => ({ isTiming: !prevState.isTiming }))
  }

  componentDidMount() {
    this.props.addKeypressListener('space', this.handleSpacebar);
  }

  render() {
    return (
      <element>
        <Timer
          currentTime={this.state.currentTime}
          isTiming={this.state.isTiming}
          times={this.state.times}
        />
        <TimeList
          times={this.state.times}
        />
        <Scramble
          scramble={this.state.scramble}
        />
      </element>
    );
  }
}

/**
 * Timer Component
 */
const Timer = (props) => {
  return (
      <bigtext label={"Timer"}
          class={stylesheet.bordered}
          top="10%"
          left="15%"
          width="65%"
          height="70%"
      >
        {props.isTiming ? JSON.stringify(props) : props.currentTime}
      </bigtext>
  );
};


/**
 * TimeList Component
 */
const TimeList = (props) => {
  return (
      <list label={"Times"}
        class={stylesheet.bordered}
        top="10%"
        width="15%"
        items={props.times}
      />
  );
};


/**
 * Scramble Component
 */
const Scramble = (props) => {
  return (
      <box label={"Times"}
          class={stylesheet.bordered}
          height="10%" 
      >

        {props.scramble}

      </box>
  );
};

/**
 * Rendering the screen. Returns the blessed screen so callers (and tests)
 * can drive and tear it down. `quit` runs on escape, q or C-c; every other
 * option is passed to blessed.screen (input, output, terminal, ...).
 */
export function startTimer({ quit = () => process.exit(0), ...screenOptions } = {}) {
  const screen = blessed.screen({
    autoPadding: true,
    smartCSR: true,
    title: 'react-blessed dashboard',
    ...screenOptions
  });

  screen.key(['escape', 'q', 'C-c'], () => quit());

  render(
    <Dashboard
      addKeypressListener={(key, fn) => screen.key(key, fn)}
    />, screen
  );

  return screen;
}
