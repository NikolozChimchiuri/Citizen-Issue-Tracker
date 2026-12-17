package com.example.backend;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
public class IssueService {

    private final IssueRepository issueRepository;

    public IssueService(IssueRepository issueRepository) {
        this.issueRepository = issueRepository;
    }

    @Cacheable(value = "issues", key = "'all'")
    public List<Issue> getAllIssues() {
        return issueRepository.findAll();
    }

    @Cacheable(value = "issues", key = "#id")
    public Optional<Issue> getIssueById(Long id) {
        return issueRepository.findById(id);
    }

    @Cacheable(value = "issues", key = "#publicId")
    public Optional<Issue> getIssueByPublicId(String publicId) {
        return issueRepository.findByPublicId(publicId);
    }

    @CacheEvict(value = "issues", allEntries = true)
    public Issue saveIssue(Issue issue) {
        return issueRepository.save(issue);
    }

    @CacheEvict(value = "issues", allEntries = true)
    public void deleteIssue(Long id) {
        issueRepository.deleteById(id);
    }

    @Transactional
    @CacheEvict(value = "issues", allEntries = true)
    public void deleteByPublicId(String publicId) {
        issueRepository.deleteByPublicId(publicId);
    }
}