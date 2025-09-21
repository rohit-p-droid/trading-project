/**
 * Unit Tests for Indices Background Job
 * Purpose: Test BullMQ job processor for automated indices data fetching
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { jest } from '@jest/globals';
import { Queue, Worker } from 'bullmq';

// Mock dependencies before importing the job processor
jest.mock('../../../src/services/market/indicesService.js');
jest.mock('../../../src/services/websocketService.js');
jest.mock('../../../src/utils/logger.js');

import { getIndices } from '../../../src/services/market/indicesService.js';
import { publishToWebSocket } from '../../../src/services/websocketService.js';
import { logger } from '../../../src/utils/logger.js';

// Import job processor after mocking dependencies
import '../../../src/jobs/fetchIndices.js';

describe('Fetch Indices Job', () => {
  let mockQueue;
  let mockWorker;
  let jobProcessor;

  beforeAll(() => {
    // Create mock BullMQ queue and worker
    mockQueue = {
      add: jest.fn(),
      getRepeatableJobs: jest.fn(),
      removeRepeatableByKey: jest.fn(),
      close: jest.fn()
    };

    mockWorker = {
      close: jest.fn()
    };

    // Mock Queue and Worker constructors
    Queue.mockImplementation(() => mockQueue);
    Worker.mockImplementation((queueName, processor) => {
      jobProcessor = processor;
      return mockWorker;
    });
  });

  beforeEach(() => {
    // Setup logger mock
    logger.info = jest.fn();
    logger.error = jest.fn();
    logger.warn = jest.fn();

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('Job Processor', () => {
    const mockIndicesData = {
      data: [
        {
          symbol: '^NSEI',
          name: 'NIFTY 50',
          last: 19650.25,
          change: 61.75,
          percent: 0.32,
          volume: 245678900,
          exchange: 'NSE'
        },
        {
          symbol: '^BSESN',
          name: 'S&P BSE SENSEX',
          last: 65432.10,
          change: 308.65,
          percent: 0.47,
          volume: 156789012,
          exchange: 'BSE'
        }
      ],
      fetchedAt: new Date().toISOString(),
      stale: false,
      cacheTTL: 30
    };

    it('should process fetch indices job successfully', async () => {
      // Mock successful indices fetch
      getIndices.mockResolvedValue(mockIndicesData);
      publishToWebSocket.mockResolvedValue(true);

      // Create mock job
      const mockJob = {
        id: 'test-job-1',
        data: {},
        updateProgress: jest.fn(),
        log: jest.fn()
      };

      // Execute job processor
      const result = await jobProcessor(mockJob);

      // Verify job execution
      expect(getIndices).toHaveBeenCalledWith({
        cacheTTL: 30
      });

      expect(publishToWebSocket).toHaveBeenCalledWith(
        'indices:live',
        {
          type: 'indices_update',
          data: mockIndicesData,
          timestamp: expect.any(String)
        }
      );

      expect(result).toMatchObject({
        success: true,
        indicesCount: 2,
        fetchedAt: expect.any(String),
        stale: false,
        publishedToWebSocket: true
      });

      expect(mockJob.updateProgress).toHaveBeenCalledWith(100);
      expect(logger.info).toHaveBeenCalledWith(
        'Indices job completed successfully',
        expect.objectContaining({
          indicesCount: 2,
          jobId: 'test-job-1'
        })
      );
    });

    it('should handle indices service failure gracefully', async () => {
      // Mock indices service failure
      getIndices.mockRejectedValue(new Error('Yahoo Finance timeout'));

      const mockJob = {
        id: 'test-job-2',
        data: {},
        updateProgress: jest.fn(),
        log: jest.fn()
      };

      // Execute job processor - should not throw
      const result = await jobProcessor(mockJob);

      expect(result).toMatchObject({
        success: false,
        error: 'Yahoo Finance timeout'
      });

      expect(publishToWebSocket).not.toHaveBeenCalled();
      expect(logger.error).toHaveBeenCalledWith(
        'Indices job failed',
        expect.objectContaining({
          error: 'Yahoo Finance timeout',
          jobId: 'test-job-2'
        })
      );
    });

    it('should handle WebSocket publish failure gracefully', async () => {
      // Mock successful indices fetch but WebSocket failure
      getIndices.mockResolvedValue(mockIndicesData);
      publishToWebSocket.mockRejectedValue(new Error('WebSocket connection failed'));

      const mockJob = {
        id: 'test-job-3',
        data: {},
        updateProgress: jest.fn(),
        log: jest.fn()
      };

      const result = await jobProcessor(mockJob);

      expect(result).toMatchObject({
        success: true,
        indicesCount: 2,
        publishedToWebSocket: false,
        websocketError: 'WebSocket connection failed'
      });

      expect(logger.warn).toHaveBeenCalledWith(
        'Failed to publish indices to WebSocket',
        expect.objectContaining({
          error: 'WebSocket connection failed'
        })
      );
    });

    it('should handle stale data appropriately', async () => {
      const staleIndicesData = {
        ...mockIndicesData,
        stale: true
      };

      getIndices.mockResolvedValue(staleIndicesData);
      publishToWebSocket.mockResolvedValue(true);

      const mockJob = {
        id: 'test-job-4',
        data: {},
        updateProgress: jest.fn(),
        log: jest.fn()
      };

      const result = await jobProcessor(mockJob);

      expect(result).toMatchObject({
        success: true,
        stale: true,
        publishedToWebSocket: true
      });

      expect(logger.warn).toHaveBeenCalledWith(
        'Publishing stale indices data',
        expect.objectContaining({
          jobId: 'test-job-4'
        })
      );
    });

    it('should update job progress correctly', async () => {
      getIndices.mockResolvedValue(mockIndicesData);
      publishToWebSocket.mockResolvedValue(true);

      const mockJob = {
        id: 'test-job-5',
        data: {},
        updateProgress: jest.fn(),
        log: jest.fn()
      };

      await jobProcessor(mockJob);

      // Verify progress updates
      expect(mockJob.updateProgress).toHaveBeenCalledWith(25); // After starting
      expect(mockJob.updateProgress).toHaveBeenCalledWith(75); // After fetching
      expect(mockJob.updateProgress).toHaveBeenCalledWith(100); // After completion
    });

    it('should log job execution details', async () => {
      getIndices.mockResolvedValue(mockIndicesData);
      publishToWebSocket.mockResolvedValue(true);

      const mockJob = {
        id: 'test-job-6',
        data: { customParam: 'test' },
        updateProgress: jest.fn(),
        log: jest.fn()
      };

      await jobProcessor(mockJob);

      expect(mockJob.log).toHaveBeenCalledWith('Starting indices data fetch');
      expect(mockJob.log).toHaveBeenCalledWith('Indices data fetched successfully');
      expect(mockJob.log).toHaveBeenCalledWith('Publishing to WebSocket');
      expect(mockJob.log).toHaveBeenCalledWith('Job completed successfully');
    });
  });

  describe('Queue Configuration', () => {
    it('should create queue with correct configuration', () => {
      expect(Queue).toHaveBeenCalledWith(
        'indices-fetch',
        expect.objectContaining({
          connection: expect.any(Object),
          defaultJobOptions: expect.objectContaining({
            removeOnComplete: 100,
            removeOnFail: 50,
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 5000
            }
          })
        })
      );
    });

    it('should create worker with correct configuration', () => {
      expect(Worker).toHaveBeenCalledWith(
        'indices-fetch',
        expect.any(Function),
        expect.objectContaining({
          connection: expect.any(Object),
          concurrency: 1,
          removeOnComplete: 100,
          removeOnFail: 50
        })
      );
    });
  });

  describe('Job Scheduling', () => {
    it('should schedule repeatable job correctly', async () => {
      mockQueue.getRepeatableJobs.mockResolvedValue([]);

      // The job should be added during module initialization
      expect(mockQueue.add).toHaveBeenCalledWith(
        'fetch-indices',
        {},
        expect.objectContaining({
          repeat: {
            pattern: '*/30 * * * * *' // Every 30 seconds
          },
          jobId: 'indices-fetch-repeatable'
        })
      );
    });

    it('should not create duplicate repeatable jobs', async () => {
      mockQueue.getRepeatableJobs.mockResolvedValue([
        { key: 'indices-fetch-repeatable' }
      ]);

      // Reset the mock to test re-initialization
      mockQueue.add.mockClear();

      // Re-import to trigger initialization again
      jest.resetModules();
      await import('../../../src/jobs/fetchIndices.js');

      // Should not add job if it already exists
      expect(mockQueue.add).not.toHaveBeenCalled();
    });
  });

  describe('Error Recovery', () => {
    it('should handle job retry on failure', async () => {
      getIndices.mockRejectedValueOnce(new Error('Temporary failure'))
                 .mockResolvedValueOnce(mockIndicesData);

      const mockJob = {
        id: 'test-job-retry',
        data: {},
        updateProgress: jest.fn(),
        log: jest.fn(),
        attemptsMade: 1
      };

      // First attempt should fail gracefully
      const result = await jobProcessor(mockJob);

      expect(result.success).toBe(false);
      expect(logger.error).toHaveBeenCalled();
    });

    it('should handle maximum retry attempts', async () => {
      getIndices.mockRejectedValue(new Error('Persistent failure'));

      const mockJob = {
        id: 'test-job-max-retry',
        data: {},
        updateProgress: jest.fn(),
        log: jest.fn(),
        attemptsMade: 3 // Maximum attempts reached
      };

      const result = await jobProcessor(mockJob);

      expect(result.success).toBe(false);
      expect(logger.error).toHaveBeenCalledWith(
        'Indices job failed',
        expect.objectContaining({
          error: 'Persistent failure',
          attemptsMade: 3
        })
      );
    });
  });

  describe('Performance Metrics', () => {
    it('should track job execution time', async () => {
      getIndices.mockResolvedValue(mockIndicesData);
      publishToWebSocket.mockResolvedValue(true);

      const mockJob = {
        id: 'test-job-metrics',
        data: {},
        updateProgress: jest.fn(),
        log: jest.fn()
      };

      const result = await jobProcessor(mockJob);

      expect(result).toHaveProperty('executionTime');
      expect(typeof result.executionTime).toBe('number');
      expect(result.executionTime).toBeGreaterThan(0);
    });

    it('should log performance metrics', async () => {
      getIndices.mockResolvedValue(mockIndicesData);
      publishToWebSocket.mockResolvedValue(true);

      const mockJob = {
        id: 'test-job-perf',
        data: {},
        updateProgress: jest.fn(),
        log: jest.fn()
      };

      await jobProcessor(mockJob);

      expect(logger.info).toHaveBeenCalledWith(
        'Indices job completed successfully',
        expect.objectContaining({
          executionTime: expect.any(Number),
          indicesCount: 2,
          jobId: 'test-job-perf'
        })
      );
    });
  });
});
