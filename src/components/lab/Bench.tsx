import Whiteboard from './Whiteboard';
import Inspection from './Inspection';
import Movies from './Movies';
import Permissions from './Permissions';
import NightShift from './NightShift';

export default function Bench({ selected }: { selected: number }) {
  return (
    <div className="bench">
      <Whiteboard hidden={selected !== 0} />
      <article id="lab-camp" hidden={selected !== 1}>
        <Inspection />
      </article>
      <article id="lab-movies" hidden={selected !== 2}>
        <Movies />
      </article>
      <article id="lab-auth" hidden={selected !== 3}>
        <Permissions />
      </article>
      <article id="lab-debug" hidden={selected !== 4}>
        <NightShift />
      </article>
    </div>
  );
}
