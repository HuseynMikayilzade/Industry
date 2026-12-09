import { useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { tasksData, type TaskSimConfig } from '../../data/tasksData';
import { taskSimulators } from '../../data/taskSimulators';
import { createTaskStore } from '../../store/createTaskStore';
import { Header } from '../layout/Header';
import { Footer } from '../layout/Footer';
import { TaskHMIPanel } from './TaskHMIPanel';
import { TaskVisualization } from './TaskVisualization';
import { TaskTagMonitor } from './TaskTagMonitor';
import { TaskLadderView } from './TaskLadderView';
import { TaskHistorian } from './TaskHistorian';
import { TaskConsole } from './TaskConsole';
import { TaskInfoPanel } from './TaskInfoPanel';

export function TaskSimulatorPage() {
  const { slug } = useParams();
  const config = useMemo(() => tasksData.find((t) => t.slug === slug), [slug]);

  if (!config) {
    return <div className="p-10 text-white font-orbitron text-2xl">Tapşırıq tapılmadı: {slug}</div>;
  }

  return <TaskSimulatorInstance key={config.id} config={config} />;
}

/**
 * Column wrappers are `display: contents` below xl, so their children become
 * items of the outer grid and can be re-ordered with `order-*`:
 *   < lg : Viz → HMI → Info → Tags → Ladder → Historian → Console (1 column)
 *   lg   : Viz, HMI full width; Info | Tags, Console | Ladder; Historian full width
 *   xl   : 3 independently scrolling columns (Info+Console | HMI+Viz+Historian | Tags+Ladder)
 */
const COLUMN = 'contents xl:flex xl:flex-col xl:gap-4 xl:min-h-0 xl:overflow-y-auto xl:pr-1 custom-scrollbar';

function TaskSimulatorInstance({ config }: { config: TaskSimConfig }) {
  // A dedicated store per lab instance
  const useTaskStore = useMemo(() => {
    const initialTags = Object.fromEntries(config.tags.map((t) => [t.name, t.initial]));
    return createTaskStore(initialTags, taskSimulators[config.id]);
  }, [config]);

  const stepSimulation = useTaskStore((s) => s.stepSimulation);
  const isRunning = useTaskStore((s) => s.isRunning);

  // Main simulation loop (10 Hz)
  useEffect(() => {
    const DT = 0.1;
    const interval = setInterval(() => stepSimulation(DT), 100);
    return () => clearInterval(interval);
  }, [stepSimulation]);

  const tagsToLog = useMemo(
    () => config.tags.filter((t) => !t.hidden && (t.type === 'I' || t.type === 'Q' || t.dataType !== 'BOOL')).slice(0, 4),
    [config],
  );

  return (
    <div className="h-[100dvh] w-full overflow-hidden flex flex-col bg-[#0b1120] relative">
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none"></div>

      <Header isRunning={isRunning} />

      <main className="flex-1 min-h-0 w-full max-w-[1920px] mx-auto p-2 sm:p-4 pb-4 z-10 flex flex-col">
        {/* Page Title & Breadcrumbs */}
        <div className="flex items-center gap-2 sm:gap-4 mb-3 sm:mb-4 shrink-0 min-w-0">
          <Link
            to="/"
            className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors shrink-0"
            aria-label="Ana səhifəyə qayıt"
          >
            <ArrowLeft size={20} />
          </Link>
          <h1
            className="min-w-0 flex-1 text-base sm:text-xl lg:text-2xl font-bold font-orbitron text-cyan-400 tracking-wider leading-snug break-words"
            style={{ textShadow: '0 0 10px rgba(6,182,212,0.5)' }}
          >
            <span className="text-cyan-600">{config.id}.</span> {config.title}
          </h1>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden xl:overflow-hidden custom-scrollbar grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-[340px_minmax(0,1fr)_360px] xl:grid-rows-[minmax(0,1fr)] gap-3 sm:gap-4 content-start">
          {/* Left column — Info & Console */}
          <div className={COLUMN}>
            <div className="order-3 xl:order-none shrink-0 min-w-0">
              <TaskInfoPanel config={config} />
            </div>
            <div className="order-7 lg:order-5 xl:order-none h-[280px] lg:h-[440px] xl:h-auto xl:flex-1 xl:min-h-[250px] shrink-0 min-w-0">
              <TaskConsole useTaskStore={useTaskStore} tagsDef={config.tags} />
            </div>
          </div>

          {/* Center column — HMI, Visualization & Historian */}
          <div className={COLUMN}>
            <div className="order-2 lg:col-span-2 xl:col-span-1 xl:order-none shrink-0 min-w-0">
              <TaskHMIPanel
                displays={config.hmiDisplays}
                buttons={config.hmiButtons}
                sliders={config.hmiSliders}
                status={config.status}
                tagsDef={config.tags}
                useTaskStore={useTaskStore}
              />
            </div>
            <div className="order-1 lg:col-span-2 xl:col-span-1 xl:order-none h-[clamp(220px,58vw,440px)] xl:h-auto xl:flex-1 xl:min-h-[300px] shrink-0 min-w-0">
              <TaskVisualization vizType={config.vizType} useTaskStore={useTaskStore} />
            </div>
            <div className="order-6 lg:order-7 lg:col-span-2 xl:col-span-1 xl:order-none h-[240px] xl:h-[220px] shrink-0 min-w-0">
              <TaskHistorian useTaskStore={useTaskStore} tagsToLog={tagsToLog} />
            </div>
          </div>

          {/* Right column — Tags & Ladder */}
          <div className={COLUMN}>
            <div className="order-4 xl:order-none h-[360px] lg:h-[440px] xl:h-auto xl:flex-[0_0_320px] shrink-0 min-w-0 flex flex-col">
              <TaskTagMonitor tagsDef={config.tags} useTaskStore={useTaskStore} />
            </div>
            <div className="order-5 lg:order-6 xl:order-none h-[440px] xl:h-auto xl:flex-1 xl:min-h-[320px] shrink-0 min-w-0 flex flex-col">
              <TaskLadderView rungsDef={config.ladderRungs} useTaskStore={useTaskStore} />
            </div>
          </div>
        </div>
      </main>

      <div className="hidden xl:block">
        <Footer />
      </div>
    </div>
  );
}
