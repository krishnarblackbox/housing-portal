package com.portal.market.service;

import com.opencsv.CSVReader;
import com.portal.market.model.PropertyRecord;
import jakarta.annotation.PostConstruct;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class DataLoaderService {

    private List<PropertyRecord> records = new ArrayList<>();

    @PostConstruct
    public void load() {
        try (CSVReader reader = new CSVReader(
                new InputStreamReader(
                        new ClassPathResource("data/House Price Dataset.csv").getInputStream()))) {

            String[] header = reader.readNext(); // skip header
            String[] line;
            while ((line = reader.readNext()) != null) {
                records.add(new PropertyRecord(
                        Integer.parseInt(line[0].trim()),
                        Double.parseDouble(line[1].trim()),
                        Integer.parseInt(line[2].trim()),
                        Double.parseDouble(line[3].trim()),
                        Integer.parseInt(line[4].trim()),
                        Double.parseDouble(line[5].trim()),
                        Double.parseDouble(line[6].trim()),
                        Double.parseDouble(line[7].trim()),
                        Double.parseDouble(line[8].trim())
                ));
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to load dataset: " + e.getMessage(), e);
        }
    }

    public List<PropertyRecord> getAll() {
        return Collections.unmodifiableList(records);
    }
}
