package com.example.backend;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class IssueService {

    private final IssueRepository issueRepository;

    public IssueService(IssueRepository issueRepository) {
        this.issueRepository = issueRepository;
    }

    public List<Issue> getIssues(String district) {
        if (district != null && !district.isBlank() && !district.equalsIgnoreCase("ALL")) {
            return issueRepository.findByDistrictOrderByCreatedAtDesc(district);
        }
        return issueRepository.findAllByOrderByCreatedAtDesc();
    }

    public Issue createIssue(Issue issue) {
        return issueRepository.save(issue);
    }

    public Issue updateStatus(Long id, String status) {
        Issue existing = issueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Issue not found with id: " + id));
        existing.setStatus(status);
        return issueRepository.save(existing);
    }

    public void deleteIssue(Long id) {
        issueRepository.deleteById(id);
    }
}