package com.mergebase.organizations.domain;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.*;
import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record Company(String name,String industry,String size,String region,String website,
                      String technology,String goals,String sponsorship,boolean published) {
    public Company {
        name=text(name);
        industry=text(industry);
        size=text(size);
        region=text(region);
        technology=text(technology);
        goals=text(goals);
        sponsorship=text(sponsorship);
        if (name.isEmpty()) throw new IllegalArgumentException();
        if (website!=null) {
            website=text(website);
            var uri=URI.create(website);
            if (!website.startsWith("https://") || uri.getHost()==null || uri.getUserInfo()!=null ||
                    uri.getPort()==0 || uri.getPort()>65535) throw new IllegalArgumentException();
        }
    }

    private static String text(String value) {
        if (value==null || value.length()>2000 || !StandardCharsets.UTF_8.newEncoder().canEncode(value)
                || value.chars().anyMatch(Character::isISOControl)) throw new IllegalArgumentException();
        return value.strip();
    }

    @Override public String toString() { return "Company profile"; }

    public Map<String,Object> fields() {
        var result=new TreeMap<String,Object>();
        result.put("name",name);
        result.put("industry",industry);
        result.put("size",size);
        result.put("region",region);
        if (website!=null) result.put("website",website);
        result.put("technology",technology);
        result.put("goals",goals);
        result.put("sponsorship",sponsorship);
        result.put("published",published);
        return result;
    }
}
