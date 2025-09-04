import { logger, type IAgentRuntime, type Project, type ProjectAgent } from '@elizaos/core';
import starterPlugin from './plugin';
import { character } from './character';
import { contentSchedule } from './contentSchedule';
import { setupCoinMarketCapWrapper } from './plugins/coinmarketcapWrapper';

const initCharacter = ({ runtime }: { runtime: IAgentRuntime }) => {
  logger.info('Initializing character');
  logger.info({ name: character.name }, 'Name:');
};

export const projectAgent: ProjectAgent = {
  character,
  init: async (runtime: IAgentRuntime) => await initCharacter({ runtime }),
  plugins: [setupCoinMarketCapWrapper()],
};

const project: Project = {
  agents: [projectAgent],
};

export { character } from './character';
export { contentSchedule } from './contentSchedule';

export default project;
