import { Link } from 'react-router-dom';
import { getRange, getVerse } from '../data/proverbs.js';

function Passage({ c, from, to }) {
  return (
    <div className="passage">
      {getRange(c, from, to).map((v) => (
        <p key={v.v}>
          <sup className="notranslate" translate="no">{v.v}</sup> {v.t}
        </p>
      ))}
      <p className="cite">
        Proverbs {c}:{from}
        {to !== from ? `–${to}` : ''} (WMB)
      </p>
    </div>
  );
}

const Quote = ({ r }) => (
  <blockquote className="quote">
    “{getVerse(r).t}” <span>Proverbs {r}</span>
  </blockquote>
);

export default function Introduction() {
  return (
    <div className="wrap narrow intro">
      <p className="eyebrow">Introduction</p>
      <h1>Before the first proverb</h1>
      <p className="lede">
        The book of Proverbs opens like a teacher clearing a table before a long conversation over coffee. Chapter 1
        tells us why the book was written, where wisdom begins, and what is at stake if we ignore it. Read this first,
        and every other proverb will make more sense.
      </p>

      <nav className="toc">
        <a href="#purpose">1. Why Proverbs was written</a>
        <a href="#foundation">2. The foundation of wisdom</a>
        <a href="#parents">3. Listen to your father and mother</a>
        <a href="#company">4. The first warning: your company</a>
        <a href="#calls">5. Wisdom calls out in the street</a>
        <a href="#use">6. How to use this app</a>
      </nav>

      <section id="purpose">
        <h2>1. Why Proverbs was written</h2>
        <Passage c={1} from={1} to={6} />
        <p>
          Proverbs is a collection, gathered mostly under King Solomon, with additions from other sages such as Agur
          and King Lemuel. Its stated purpose is practical: not to make us clever, but to make us <em>skillful at
          living</em>. The Hebrew word for wisdom, <em>chokmah</em>, was used for the skill of a craftsman. Proverbs
          teaches the craft of a good life.
        </p>
        <p>Notice who the book is for:</p>
        <ul>
          <li>
            <strong>The simple</strong> (v. 4): the inexperienced, who are easily led. Proverbs gives them prudence.
          </li>
          <li>
            <strong>The young</strong> (v. 4): those who need knowledge and discretion before life tests them.
          </li>
          <li>
            <strong>The wise</strong> (v. 5): even the wise are invited to “hear and increase in learning.” No one
            graduates from wisdom.
          </li>
        </ul>
      </section>

      <section id="foundation" className="foundation-box">
        <h2>2. The foundation of wisdom</h2>
        <blockquote className="big-quote">“{getVerse('1:7').t}”</blockquote>
        <p className="cite">Proverbs 1:7, the motto of the whole book</p>
        <p>
          Everything in Proverbs is built on this verse. Wisdom does not begin with intelligence, education or
          experience. It begins with a right relationship with God.
        </p>
        <h3>What “the fear of the LORD” means</h3>
        <p>
          The fear of the LORD is reverent awe: taking God seriously, trusting Him more than ourselves, and wanting to
          live His way. But it is also, honestly, <em>fear</em>. God is holy and just, and He punishes sin. Jesus
          (Yeshua) said it plainly:
        </p>
        <blockquote className="quote">
          “Don’t be afraid of those who kill the body, but are not able to kill the soul. Rather, fear him who is able
          to destroy both soul and body in Gehinnom.” <span>Matthew 10:28 (WMB)</span>
        </blockquote>
        <p>
          Knowing that God has the power to judge, and that sin leads ultimately to eternal punishment, is often what
          first brings a person to repentance. It wakes us up to how serious sin is and sends us running to Him for
          mercy. And it keeps doing its work after that. When temptation comes, remembering the pain God can allow
          sin to bring, in this life and the next, is a strong motive to turn away from it:
        </p>
        <Quote r="16:6" />
        <p>
          Of course, that is not the whole of it. We love Him, we respect Him, and we <em>want</em> to follow Him,
          because He first loved us. A child who loves a good father still respects his discipline, and the LORD
          “corrects, even as a father reproves the son in whom he delights” (3:12). Love and fear are not opposites
          here; they work together to keep us close to Him. Proverbs fills in the picture:
        </p>
        <ul>
          <li>
            <strong>It is trust.</strong> <Quote r="3:5" />
          </li>
          <li>
            <strong>It is humility.</strong> <Quote r="3:7" />
          </li>
          <li>
            <strong>It turns from evil.</strong> <Quote r="8:13" />
          </li>
          <li>
            <strong>It gives life and security.</strong> <Quote r="14:27" />
          </li>
        </ul>
        <h3>The beginning, and the first principle</h3>
        <p>
          “Beginning” means both <em>starting point</em> and <em>chief part</em>. Like the foundation of a house, the
          fear of the LORD is where wisdom starts and what holds the rest up. The book repeats it near the end of its
          opening section, framing chapters 1–9:
        </p>
        <Quote r="9:10" />
        <h3>The two paths</h3>
        <p>
          The second half of 1:7 shows the alternative: “the foolish despise wisdom and instruction.” In Proverbs, the
          fool is not someone with a low IQ. The fool is someone who will not be taught. From this verse on, the book
          sets two paths side by side: the wise and the foolish, the righteous and the wicked, life and death.
        </p>
      </section>

      <section id="parents">
        <h2>3. Listen to your father and mother</h2>
        <Passage c={1} from={8} to={9} />
        <p>
          Wisdom is handed down. Much of Proverbs is written as a parent speaking to a child: “My son, listen.” Wisdom
          received from those who walked the road ahead of us is called a garland and a chain: something that honors
          and adorns the one who wears it.
        </p>
      </section>

      <section id="company">
        <h2>4. The first warning: your company</h2>
        <Passage c={1} from={10} to={19} />
        <p>
          The very first practical warning in Proverbs is about who we walk with. The invitation of sinners sounds
          exciting (“we’ll find all valuable wealth”) but the trap they set for others catches themselves. Greed “takes
          away the life of its owners.” Wisdom is often decided not in a single moment, but in the company we keep.
        </p>
        <p>
          <Link to="/categories/companions">Explore: Friendship &amp; Companions →</Link>
        </p>
      </section>

      <section id="calls">
        <h2>5. Wisdom calls out in the street</h2>
        <Passage c={1} from={20} to={33} />
        <p>
          Here wisdom is pictured as a woman crying out in the busiest public places: the street, the markets, the city
          gates. Wisdom is not hidden or reserved for experts. She is calling to everyone, out loud.
        </p>
        <p>
          But this passage is also sobering. Wisdom can be refused, and refusing it has consequences: “they will eat of
          the fruit of their own way.” The chapter ends with a promise for those who listen:
        </p>
        <Quote r="1:33" />
      </section>

      <section id="use">
        <h2>6. How to use this app</h2>
        <ol>
          <li>
            <strong>Choose what you want to grow in.</strong> Every one of the {915} verses in Proverbs is sorted into
            one or more <Link to="/categories">categories</Link>, from money and words to anger and friendship.
          </li>
          <li>
            <strong>Read slowly.</strong> Proverbs are meant to be sipped, not gulped. Take one or two and carry them
            through your day.
          </li>
          <li>
            <strong>Save and reflect.</strong> <Link to="/login">Create a free account</Link> to save favorite verses and
            categories to your cup, and share reflections with other readers.
          </li>
          <li>
            <strong>Read whole chapters.</strong> Proverbs 1–9 are connected teaching; read them in{' '}
            <Link to="/chapters">chapter view</Link> to follow the flow.
          </li>
        </ol>
        <p className="center">
          <Link to="/categories/foundation" className="btn btn-gold">
            Begin with the Fear of the LORD
          </Link>
        </p>
      </section>
    </div>
  );
}
