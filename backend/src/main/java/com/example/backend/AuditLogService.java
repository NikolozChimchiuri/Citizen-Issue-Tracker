package com.example.backend;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuditLogService {

    private static final Logger log = LoggerFactory.getLogger(AuditLogService.class);
    private final AuditLogRepository repository;

    public AuditLogService(AuditLogRepository repository) {
        this.repository = repository;
    }

    @Async
    @Transactional
    public void record(String actorId, String actorName, String actorRole,
                       String action, String entityType, String entityId,
                       String details, String ipAddress) {
        try {
            AuditLog entry = new AuditLog(
                actorId != null ? actorId : "system",
                actorName != null ? actorName : "System",
                actorRole != null ? actorRole : "SYSTEM",
                action,
                entityType,
                entityId,
                details,
                ipAddress != null ? ipAddress : "unknown"
            );
            repository.save(entry);
        } catch (Exception ex) {
            log.error("Failed to save audit log for action={} entity={}:{}", action, entityType, entityId, ex);
        }
    }

    @Transactional(readOnly = true)
    public List<AuditLog> getEntityHistory(String entityType, String entityId) {
        return repository.findByEntityTypeAndEntityIdOrderByCreatedAtDesc(entityType, entityId);
    }

    @Transactional(readOnly = true)
    public Page<AuditLog> getRecentLogs(int page, int size) {
        int safeSize = Math.min(Math.max(size, 1), 100);
        return repository.findAll(PageRequest.of(Math.max(page, 0), safeSize, Sort.by("createdAt").descending()));
    }
}