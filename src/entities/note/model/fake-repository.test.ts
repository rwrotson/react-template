import { createFakeNoteRepository, describeNoteRepositoryContract } from '../testing';

describeNoteRepositoryContract('Fake repository', () => createFakeNoteRepository());
