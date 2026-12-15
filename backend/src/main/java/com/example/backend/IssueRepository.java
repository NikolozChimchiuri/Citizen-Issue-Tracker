package com.example.backend;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IssueRepository extends JpaRepository<Issue, Long> {
    List<Issue> findByDistrict(String district);
    List<Issue> findByDistrictOrderByCreatedAtDesc(String district);
    List<Issue> findAllByOrderByCreatedAtDesc();
}