package com.example.backend;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
public class IssueService {

    private final IssueRepository issueRepository;

    public IssueService(IssueRepository issueRepository) {
        this.issueRepository = issueRepository;
    }

    @Cacheable(value = "issues", key = "#district == null || #district.isEmpty() ? 'all' : #district")
    public List<Issue> getIssues(String district) {
        if (district != null && !district.isEmpty()) {
            return issueRepository.findByDistrict(district);
        }
        return issueRepository.findAll();
    }

    @CacheEvict(value = "issues", allEntries = true)
    public Issue createIssue(Issue issue) {
        return issueRepository.save(Objects.requireNonNull(issue));
    }

    @CacheEvict(value = "issues", allEntries = true)
    public Issue upvoteIssue(Long id) {
        Issue issue = issueRepository.findById(Objects.requireNonNull(id))
                .orElseThrow(() -> new RuntimeException("Issue not found: " + id));
        issue.setUpvotes(issue.getUpvotes() + 1);
        return issueRepository.save(issue);
    }

    @CacheEvict(value = "issues", allEntries = true)
    public Issue updateStatus(Long id, String status) {
        Issue issue = issueRepository.findById(Objects.requireNonNull(id))
                .orElseThrow(() -> new RuntimeException("Issue not found: " + id));
        issue.setStatus(status);
        return issueRepository.save(issue);
    }

    @CacheEvict(value = "issues", allEntries = true)
    public void deleteIssue(Long id) {
        issueRepository.deleteById(Objects.requireNonNull(id));
    }
}