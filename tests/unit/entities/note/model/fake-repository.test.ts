import { createFakeNoteRepository, describeNoteRepositoryContract } from '@tests/support/note';

describeNoteRepositoryContract('Fake repository', () => createFakeNoteRepository());
